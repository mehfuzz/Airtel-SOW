import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Plus, Trash } from "@phosphor-icons/react";

function SectionHeader({ number, title }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-7 h-7 rounded-sm bg-[#0A0A0A] flex items-center justify-center shrink-0">
        <span className="text-white text-xs font-bold" style={{ fontFamily: 'var(--font-mono)' }}>{number}</span>
      </div>
      <h2 className="text-xl font-medium tracking-tight text-[#0A0A0A]" style={{ fontFamily: 'var(--font-heading)' }}>
        {title}
      </h2>
    </div>
  );
}

function FormField({ label, children, required }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-bold uppercase tracking-[0.15em] text-neutral-500" style={{ fontFamily: 'var(--font-body)' }}>
        {label} {required && <span className="text-[#E50000]">*</span>}
      </Label>
      {children}
    </div>
  );
}

export default function SOWForm({ formData, setFormData, validationResult, isSubmitting, submitted }) {
  const disabled = isSubmitting || submitted;

  const update = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateDeliverable = (index, field, value) => {
    setFormData(prev => {
      const deliverables = [...prev.deliverables];
      deliverables[index] = { ...deliverables[index], [field]: value };
      return { ...prev, deliverables };
    });
  };

  const addDeliverable = () => {
    setFormData(prev => ({
      ...prev,
      deliverables: [...prev.deliverables, { name: "", description: "", deadline: "" }],
    }));
  };

  const removeDeliverable = (index) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, i) => i !== index),
    }));
  };

  const inputClass = "rounded-sm border-neutral-300 focus:ring-2 focus:ring-[#E50000] focus:border-transparent focus:outline-none";

  const getSectionStatus = (sectionName) => {
    if (!validationResult) return null;
    const check = validationResult.checks?.find(c => c.section.toLowerCase().includes(sectionName.toLowerCase()));
    return check?.status;
  };

  const sectionBorder = (sectionName) => {
    const status = getSectionStatus(sectionName);
    if (status === "pass") return "border-l-2 border-l-green-500";
    if (status === "fail") return "border-l-2 border-l-red-500";
    if (status === "warning") return "border-l-2 border-l-amber-500";
    return "border border-neutral-200";
  };

  return (
    <div className="space-y-6" data-testid="sow-form">
      {/* Section 1: Project Details */}
      <div className={`p-8 rounded-sm bg-white ${sectionBorder("project")}`} data-testid="section-project-details">
        <SectionHeader number="01" title="Project Details" />
        <div className="space-y-4">
          <FormField label="Project Title" required>
            <Input
              data-testid="input-project-title"
              className={inputClass}
              placeholder="e.g., Network Expansion Phase III"
              value={formData.project_title}
              onChange={e => update("project_title", e.target.value)}
              disabled={disabled}
            />
          </FormField>
          <FormField label="Project Description" required>
            <Textarea
              data-testid="input-project-description"
              className={`${inputClass} min-h-[100px]`}
              placeholder="Detailed description of the project..."
              value={formData.project_description}
              onChange={e => update("project_description", e.target.value)}
              disabled={disabled}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Project Code">
              <Input
                data-testid="input-project-code"
                className={inputClass}
                placeholder="e.g., NE-PH3-2026"
                value={formData.project_code}
                onChange={e => update("project_code", e.target.value)}
                disabled={disabled}
              />
            </FormField>
            <FormField label="Department" required>
              <Select value={formData.department} onValueChange={v => update("department", v)} disabled={disabled}>
                <SelectTrigger className={inputClass} data-testid="select-department">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Network Operations">Network Operations</SelectItem>
                  <SelectItem value="IT Infrastructure">IT Infrastructure</SelectItem>
                  <SelectItem value="Supply Chain">Supply Chain</SelectItem>
                  <SelectItem value="Procurement">Procurement</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>
        </div>
      </div>

      <Separator className="bg-neutral-100" />

      {/* Section 2: Vendor Information */}
      <div className={`p-8 rounded-sm bg-white ${sectionBorder("vendor")}`} data-testid="section-vendor-info">
        <SectionHeader number="02" title="Vendor Information" />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Vendor Name" required>
              <Input
                data-testid="input-vendor-name"
                className={inputClass}
                placeholder="Company name"
                value={formData.vendor_name}
                onChange={e => update("vendor_name", e.target.value)}
                disabled={disabled}
              />
            </FormField>
            <FormField label="Contact Person" required>
              <Input
                data-testid="input-vendor-contact"
                className={inputClass}
                placeholder="Name / Email / Phone"
                value={formData.vendor_contact}
                onChange={e => update("vendor_contact", e.target.value)}
                disabled={disabled}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="GSTIN">
              <Input
                data-testid="input-vendor-gstin"
                className={inputClass}
                placeholder="22AAAAA0000A1Z5"
                value={formData.vendor_gstin}
                onChange={e => update("vendor_gstin", e.target.value)}
                disabled={disabled}
              />
            </FormField>
            <FormField label="Address">
              <Input
                data-testid="input-vendor-address"
                className={inputClass}
                placeholder="Vendor address"
                value={formData.vendor_address}
                onChange={e => update("vendor_address", e.target.value)}
                disabled={disabled}
              />
            </FormField>
          </div>
        </div>
      </div>

      <Separator className="bg-neutral-100" />

      {/* Section 3: Scope of Work */}
      <div className={`p-8 rounded-sm bg-white ${sectionBorder("scope")}`} data-testid="section-scope">
        <SectionHeader number="03" title="Scope of Work" />
        <div className="space-y-4">
          <FormField label="Scope Description" required>
            <Textarea
              data-testid="input-scope-description"
              className={`${inputClass} min-h-[120px]`}
              placeholder="Detailed description of the work to be performed..."
              value={formData.scope_description}
              onChange={e => update("scope_description", e.target.value)}
              disabled={disabled}
            />
          </FormField>
          <FormField label="Objectives" required>
            <Textarea
              data-testid="input-objectives"
              className={`${inputClass} min-h-[80px]`}
              placeholder="Key objectives of this engagement..."
              value={formData.objectives}
              onChange={e => update("objectives", e.target.value)}
              disabled={disabled}
            />
          </FormField>
          <FormField label="Exclusions">
            <Textarea
              data-testid="input-exclusions"
              className={`${inputClass} min-h-[60px]`}
              placeholder="What is explicitly out of scope..."
              value={formData.exclusions}
              onChange={e => update("exclusions", e.target.value)}
              disabled={disabled}
            />
          </FormField>
        </div>
      </div>

      <Separator className="bg-neutral-100" />

      {/* Section 4: Deliverables */}
      <div className={`p-8 rounded-sm bg-white ${sectionBorder("deliverable")}`} data-testid="section-deliverables">
        <SectionHeader number="04" title="Deliverables" />
        <div className="space-y-4">
          {formData.deliverables.map((d, i) => (
            <div key={i} className="p-4 border border-neutral-200 rounded-sm space-y-3" data-testid={`deliverable-${i}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                  Deliverable {i + 1}
                </span>
                {formData.deliverables.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDeliverable(i)}
                    disabled={disabled}
                    className="text-neutral-400 hover:text-red-600 h-7 w-7 p-0"
                    data-testid={`remove-deliverable-${i}`}
                  >
                    <Trash size={14} />
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <FormField label="Name" required>
                  <Input
                    data-testid={`input-deliverable-name-${i}`}
                    className={inputClass}
                    placeholder="Deliverable name"
                    value={d.name}
                    onChange={e => updateDeliverable(i, "name", e.target.value)}
                    disabled={disabled}
                  />
                </FormField>
                <FormField label="Description">
                  <Input
                    data-testid={`input-deliverable-desc-${i}`}
                    className={inputClass}
                    placeholder="Brief description"
                    value={d.description}
                    onChange={e => updateDeliverable(i, "description", e.target.value)}
                    disabled={disabled}
                  />
                </FormField>
                <FormField label="Deadline">
                  <Input
                    data-testid={`input-deliverable-deadline-${i}`}
                    className={inputClass}
                    type="date"
                    value={d.deadline}
                    onChange={e => updateDeliverable(i, "deadline", e.target.value)}
                    disabled={disabled}
                  />
                </FormField>
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={addDeliverable}
            disabled={disabled}
            className="rounded-sm border-dashed text-neutral-500 hover:text-[#0A0A0A]"
            data-testid="add-deliverable-btn"
          >
            <Plus size={14} className="mr-1" /> Add Deliverable
          </Button>
        </div>
      </div>

      <Separator className="bg-neutral-100" />

      {/* Section 5: Timeline */}
      <div className={`p-8 rounded-sm bg-white ${sectionBorder("timeline")}`} data-testid="section-timeline">
        <SectionHeader number="05" title="Timeline" />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start Date" required>
              <Input
                data-testid="input-start-date"
                className={inputClass}
                type="date"
                value={formData.start_date}
                onChange={e => update("start_date", e.target.value)}
                disabled={disabled}
              />
            </FormField>
            <FormField label="End Date" required>
              <Input
                data-testid="input-end-date"
                className={inputClass}
                type="date"
                value={formData.end_date}
                onChange={e => update("end_date", e.target.value)}
                disabled={disabled}
              />
            </FormField>
          </div>
          <FormField label="Key Milestones">
            <Textarea
              data-testid="input-milestones"
              className={`${inputClass} min-h-[80px]`}
              placeholder="List key milestones and their expected dates..."
              value={formData.milestones}
              onChange={e => update("milestones", e.target.value)}
              disabled={disabled}
            />
          </FormField>
        </div>
      </div>

      <Separator className="bg-neutral-100" />

      {/* Section 6: Budget */}
      <div className={`p-8 rounded-sm bg-white ${sectionBorder("budget")}`} data-testid="section-budget">
        <SectionHeader number="06" title="Budget & Payment" />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Total Budget" required>
              <Input
                data-testid="input-total-budget"
                className={inputClass}
                placeholder="e.g., 50,00,000"
                value={formData.total_budget}
                onChange={e => update("total_budget", e.target.value)}
                disabled={disabled}
              />
            </FormField>
            <FormField label="Currency">
              <Select value={formData.currency} onValueChange={v => update("currency", v)} disabled={disabled}>
                <SelectTrigger className={inputClass} data-testid="select-currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INR">INR</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>
          <FormField label="Payment Terms" required>
            <Textarea
              data-testid="input-payment-terms"
              className={`${inputClass} min-h-[80px]`}
              placeholder="e.g., 30% advance, 40% on milestone completion, 30% on final delivery..."
              value={formData.payment_terms}
              onChange={e => update("payment_terms", e.target.value)}
              disabled={disabled}
            />
          </FormField>
        </div>
      </div>

      <Separator className="bg-neutral-100" />

      {/* Section 7: Terms */}
      <div className={`p-8 rounded-sm bg-white ${sectionBorder("terms")}`} data-testid="section-terms">
        <SectionHeader number="07" title="Terms & Conditions" />
        <div className="space-y-4">
          <FormField label="Warranty">
            <Textarea
              data-testid="input-warranty"
              className={`${inputClass} min-h-[60px]`}
              placeholder="Warranty terms and duration..."
              value={formData.warranty}
              onChange={e => update("warranty", e.target.value)}
              disabled={disabled}
            />
          </FormField>
          <FormField label="SLA">
            <Textarea
              data-testid="input-sla"
              className={`${inputClass} min-h-[60px]`}
              placeholder="Service Level Agreement terms..."
              value={formData.sla}
              onChange={e => update("sla", e.target.value)}
              disabled={disabled}
            />
          </FormField>
          <FormField label="Penalties">
            <Textarea
              data-testid="input-penalties"
              className={`${inputClass} min-h-[60px]`}
              placeholder="Penalty clauses for non-compliance..."
              value={formData.penalties}
              onChange={e => update("penalties", e.target.value)}
              disabled={disabled}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}
