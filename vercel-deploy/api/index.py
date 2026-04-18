from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client
from pydantic import BaseModel, Field
from typing import List, Optional
import os
import uuid
import json
import logging
from datetime import datetime, timezone

# Supabase connection
supabase = create_client(
    os.environ['SUPABASE_URL'],
    os.environ['SUPABASE_KEY']
)

EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# --- Models ---

class Deliverable(BaseModel):
    name: str = ""
    description: str = ""
    deadline: str = ""

class SOWFormData(BaseModel):
    project_title: str = ""
    project_description: str = ""
    project_code: str = ""
    department: str = ""
    vendor_name: str = ""
    vendor_contact: str = ""
    vendor_gstin: str = ""
    vendor_address: str = ""
    scope_description: str = ""
    objectives: str = ""
    exclusions: str = ""
    deliverables: List[Deliverable] = []
    start_date: str = ""
    end_date: str = ""
    milestones: str = ""
    total_budget: str = ""
    currency: str = "INR"
    payment_terms: str = ""
    warranty: str = ""
    sla: str = ""
    penalties: str = ""

class ValidationCheck(BaseModel):
    section: str
    status: str  # "pass" | "fail" | "warning"
    message: str

class ValidationResponse(BaseModel):
    overall_status: str  # "pass" | "fail"
    checks: List[ValidationCheck]
    summary: str


# --- AI Validation ---

async def validate_sow_with_ai(form_data: SOWFormData) -> ValidationResponse:
    from emergentintegrations.llm.chat import LlmChat, UserMessage

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"sow-validation-{uuid.uuid4()}",
        system_message="""You are an expert SOW (Statement of Work) validator for Airtel SCM procurement.
Your job is to validate SOW form submissions for completeness, logical consistency, and business sense.

You must return a JSON response with this exact structure:
{
  "overall_status": "pass" or "fail",
  "checks": [
    {"section": "Section Name", "status": "pass" or "fail" or "warning", "message": "Explanation"},
    ...
  ],
  "summary": "Brief overall summary"
}

Validation rules:
1. COMPLETENESS: All critical fields must be filled. Project title, description, vendor name, scope, at least 1 deliverable, dates, and budget are mandatory.
2. LOGICAL CONSISTENCY: End date must be after start date. Budget should be reasonable for the scope described. Deliverable deadlines should fall within project timeline.
3. BUSINESS CONTEXT: Scope description should be clear and specific (not vague). Deliverables should be measurable. Payment terms should make sense.

Check these sections: Project Details, Vendor Information, Scope of Work, Deliverables, Timeline, Budget & Payment, Terms & Conditions.

IMPORTANT: Return ONLY valid JSON, no markdown formatting, no code blocks."""
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")

    form_dict = form_data.model_dump()
    deliverables_text = "\n".join(
        [f"  - {d['name']}: {d['description']} (Deadline: {d['deadline']})" for d in form_dict['deliverables']]
    ) if form_dict['deliverables'] else "  None provided"

    prompt = f"""Please validate this SOW form submission:

PROJECT DETAILS:
- Title: {form_dict['project_title']}
- Description: {form_dict['project_description']}
- Project Code: {form_dict['project_code']}
- Department: {form_dict['department']}

VENDOR INFORMATION:
- Name: {form_dict['vendor_name']}
- Contact: {form_dict['vendor_contact']}
- GSTIN: {form_dict['vendor_gstin']}
- Address: {form_dict['vendor_address']}

SCOPE OF WORK:
- Description: {form_dict['scope_description']}
- Objectives: {form_dict['objectives']}
- Exclusions: {form_dict['exclusions']}

DELIVERABLES:
{deliverables_text}

TIMELINE:
- Start Date: {form_dict['start_date']}
- End Date: {form_dict['end_date']}
- Milestones: {form_dict['milestones']}

BUDGET:
- Total: {form_dict['total_budget']} {form_dict['currency']}
- Payment Terms: {form_dict['payment_terms']}

TERMS & CONDITIONS:
- Warranty: {form_dict['warranty']}
- SLA: {form_dict['sla']}
- Penalties: {form_dict['penalties']}

Return your validation result as JSON only."""

    user_message = UserMessage(text=prompt)
    response = await chat.send_message(user_message)

    try:
        clean = response.strip()
        if clean.startswith("```"):
            clean = clean.split("\n", 1)[1] if "\n" in clean else clean[3:]
            if clean.endswith("```"):
                clean = clean[:-3]
            clean = clean.strip()
        result = json.loads(clean)
        return ValidationResponse(**result)
    except Exception as e:
        logger.error(f"AI response parse error: {e}, raw: {response[:500]}")
        return ValidationResponse(
            overall_status="fail",
            checks=[ValidationCheck(section="System", status="fail", message="AI validation parsing failed. Please try again.")],
            summary="Validation could not be completed. Please retry."
        )


# --- Routes ---

@app.get("/api")
async def root():
    return {"message": "Airtel SCM SOW API"}

@app.post("/api/sow/validate")
async def validate_sow(form_data: SOWFormData):
    try:
        result = await validate_sow_with_ai(form_data)
        return result.model_dump()
    except Exception as e:
        logger.error(f"Validation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/sow/submit")
async def submit_sow(form_data: SOWFormData):
    validation = await validate_sow_with_ai(form_data)
    if validation.overall_status != "pass":
        raise HTTPException(status_code=400, detail="SOW did not pass AI validation. Please fix issues and revalidate.")

    sow_id = str(uuid.uuid4())
    form_dict = form_data.model_dump()

    row = {
        "id": sow_id,
        "project_title": form_dict["project_title"],
        "project_description": form_dict["project_description"],
        "project_code": form_dict["project_code"],
        "department": form_dict["department"],
        "vendor_name": form_dict["vendor_name"],
        "vendor_contact": form_dict["vendor_contact"],
        "vendor_gstin": form_dict["vendor_gstin"],
        "vendor_address": form_dict["vendor_address"],
        "scope_description": form_dict["scope_description"],
        "objectives": form_dict["objectives"],
        "exclusions": form_dict["exclusions"],
        "deliverables": form_dict["deliverables"],
        "start_date": form_dict["start_date"],
        "end_date": form_dict["end_date"],
        "milestones": form_dict["milestones"],
        "total_budget": form_dict["total_budget"],
        "currency": form_dict["currency"],
        "payment_terms": form_dict["payment_terms"],
        "warranty": form_dict["warranty"],
        "sla": form_dict["sla"],
        "penalties": form_dict["penalties"],
        "validation_result": validation.model_dump(),
        "status": "submitted",
    }

    supabase.table("sow_documents").insert(row).execute()
    return {"message": "SOW submitted successfully", "id": sow_id}

@app.get("/api/sow/list")
async def list_sows():
    result = supabase.table("sow_documents").select("*").order("created_at", desc=True).execute()
    rows = result.data
    # Reconstruct form_data shape for frontend compatibility
    return [_row_to_sow(r) for r in rows]

@app.get("/api/sow/{sow_id}")
async def get_sow(sow_id: str):
    result = supabase.table("sow_documents").select("*").eq("id", sow_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="SOW not found")
    return _row_to_sow(result.data[0])


def _row_to_sow(row: dict) -> dict:
    """Convert a flat Supabase row back into the nested shape the frontend expects."""
    return {
        "id": row["id"],
        "form_data": {
            "project_title": row.get("project_title", ""),
            "project_description": row.get("project_description", ""),
            "project_code": row.get("project_code", ""),
            "department": row.get("department", ""),
            "vendor_name": row.get("vendor_name", ""),
            "vendor_contact": row.get("vendor_contact", ""),
            "vendor_gstin": row.get("vendor_gstin", ""),
            "vendor_address": row.get("vendor_address", ""),
            "scope_description": row.get("scope_description", ""),
            "objectives": row.get("objectives", ""),
            "exclusions": row.get("exclusions", ""),
            "deliverables": row.get("deliverables", []),
            "start_date": row.get("start_date", ""),
            "end_date": row.get("end_date", ""),
            "milestones": row.get("milestones", ""),
            "total_budget": row.get("total_budget", ""),
            "currency": row.get("currency", "INR"),
            "payment_terms": row.get("payment_terms", ""),
            "warranty": row.get("warranty", ""),
            "sla": row.get("sla", ""),
            "penalties": row.get("penalties", ""),
        },
        "validation_result": row.get("validation_result"),
        "status": row.get("status", "submitted"),
        "created_at": row.get("created_at", ""),
    }
