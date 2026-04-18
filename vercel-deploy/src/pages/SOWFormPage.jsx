import { useState, useCallback } from "react";
import SOWForm from "@/components/SOWForm";
import AITerminal from "@/components/AITerminal";

const INITIAL_FORM = {
  project_title: "",
  project_description: "",
  project_code: "",
  department: "",
  vendor_name: "",
  vendor_contact: "",
  vendor_gstin: "",
  vendor_address: "",
  scope_description: "",
  objectives: "",
  exclusions: "",
  deliverables: [{ name: "", description: "", deadline: "" }],
  start_date: "",
  end_date: "",
  milestones: "",
  total_budget: "",
  currency: "INR",
  payment_terms: "",
  warranty: "",
  sla: "",
  penalties: "",
};

export default function SOWFormPage() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [validationResult, setValidationResult] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleReset = useCallback(() => {
    setFormData(INITIAL_FORM);
    setValidationResult(null);
    setSubmitted(false);
  }, []);

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-8">
      <div className="mb-8">
        <h1
          className="text-3xl sm:text-4xl font-black tracking-tight leading-none text-[#0A0A0A]"
          style={{ fontFamily: 'var(--font-heading)' }}
          data-testid="page-title"
        >
          Statement of Work
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]" style={{ fontFamily: 'var(--font-body)' }}>
          Complete the form below and run AI validation before submitting to Airtel SCM buyers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <SOWForm
            formData={formData}
            setFormData={setFormData}
            validationResult={validationResult}
            isSubmitting={isSubmitting}
            submitted={submitted}
          />
        </div>
        <div className="lg:col-span-4">
          <AITerminal
            formData={formData}
            validationResult={validationResult}
            setValidationResult={setValidationResult}
            isValidating={isValidating}
            setIsValidating={setIsValidating}
            isSubmitting={isSubmitting}
            setIsSubmitting={setIsSubmitting}
            submitted={submitted}
            setSubmitted={setSubmitted}
            onReset={handleReset}
          />
        </div>
      </div>
    </div>
  );
}
