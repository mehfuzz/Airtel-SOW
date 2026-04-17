from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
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

class SOWDocument(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    form_data: SOWFormData
    validation_result: Optional[ValidationResponse] = None
    status: str = "submitted"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# --- AI Validation ---

async def validate_sow_with_ai(form_data: SOWFormData) -> ValidationResponse:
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
    deliverables_text = "\n".join([f"  - {d['name']}: {d['description']} (Deadline: {d['deadline']})" for d in form_dict['deliverables']]) if form_dict['deliverables'] else "  None provided"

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

    import json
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

@api_router.get("/")
async def root():
    return {"message": "Airtel SCM SOW API"}

@api_router.post("/sow/validate", response_model=ValidationResponse)
async def validate_sow(form_data: SOWFormData):
    try:
        result = await validate_sow_with_ai(form_data)
        return result
    except Exception as e:
        logger.error(f"Validation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/sow/submit")
async def submit_sow(form_data: SOWFormData):
    # Run validation first
    validation = await validate_sow_with_ai(form_data)
    if validation.overall_status != "pass":
        raise HTTPException(status_code=400, detail="SOW did not pass AI validation. Please fix issues and revalidate.")

    doc = SOWDocument(form_data=form_data, validation_result=validation)
    doc_dict = doc.model_dump()
    await db.sow_documents.insert_one(doc_dict)
    doc_dict.pop('_id', None)
    return {"message": "SOW submitted successfully", "id": doc.id}

@api_router.get("/sow/list")
async def list_sows():
    docs = await db.sow_documents.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return docs

@api_router.get("/sow/{sow_id}")
async def get_sow(sow_id: str):
    doc = await db.sow_documents.find_one({"id": sow_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="SOW not found")
    return doc

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
