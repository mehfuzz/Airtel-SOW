import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle, XCircle, Warning } from "@phosphor-icons/react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const STATUS_ICONS = {
  pass: <CheckCircle size={14} weight="fill" className="text-green-500" />,
  fail: <XCircle size={14} weight="fill" className="text-red-500" />,
  warning: <Warning size={14} weight="fill" className="text-amber-500" />,
};

function DetailRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="py-2 border-b border-neutral-100 last:border-0">
      <span className="text-xs font-bold uppercase tracking-[0.15em] text-neutral-400" style={{ fontFamily: 'var(--font-body)' }}>
        {label}
      </span>
      <p className="text-sm text-[#0A0A0A] mt-0.5 whitespace-pre-wrap" style={{ fontFamily: 'var(--font-body)' }}>
        {value}
      </p>
    </div>
  );
}

export default function SOWDetailPage() {
  const { id } = useParams();
  const [sow, setSow] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSOW = async () => {
      try {
        const res = await axios.get(`${API}/sow/${id}`);
        setSow(res.data);
      } catch (err) {
        console.error("Failed to load SOW", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSOW();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-8">
        <div className="h-8 w-48 bg-neutral-100 animate-pulse rounded-sm mb-8" />
        <div className="h-96 bg-neutral-100 animate-pulse rounded-sm" />
      </div>
    );
  }

  if (!sow) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-8 text-center">
        <p className="text-neutral-500">SOW not found.</p>
        <Link to="/dashboard" className="text-[#E50000] text-sm mt-2 inline-block">Back to Dashboard</Link>
      </div>
    );
  }

  const fd = sow.form_data;
  const vr = sow.validation_result;

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-8" data-testid="sow-detail-page">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-[#0A0A0A] mb-6 transition-colors"
        data-testid="back-to-dashboard"
      >
        <ArrowLeft size={14} />
        Back to Dashboard
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <h1
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0A]"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {fd.project_title}
        </h1>
        <Badge className="rounded-sm text-[10px] bg-green-500/10 text-green-700 border-green-200">
          {sow.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Project */}
          <div className="border border-neutral-200 rounded-sm p-6">
            <h3 className="text-base font-medium mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Project Details</h3>
            <DetailRow label="Title" value={fd.project_title} />
            <DetailRow label="Description" value={fd.project_description} />
            <DetailRow label="Project Code" value={fd.project_code} />
            <DetailRow label="Department" value={fd.department} />
          </div>

          {/* Vendor */}
          <div className="border border-neutral-200 rounded-sm p-6">
            <h3 className="text-base font-medium mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Vendor Information</h3>
            <DetailRow label="Vendor Name" value={fd.vendor_name} />
            <DetailRow label="Contact" value={fd.vendor_contact} />
            <DetailRow label="GSTIN" value={fd.vendor_gstin} />
            <DetailRow label="Address" value={fd.vendor_address} />
          </div>

          {/* Scope */}
          <div className="border border-neutral-200 rounded-sm p-6">
            <h3 className="text-base font-medium mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Scope of Work</h3>
            <DetailRow label="Scope" value={fd.scope_description} />
            <DetailRow label="Objectives" value={fd.objectives} />
            <DetailRow label="Exclusions" value={fd.exclusions} />
          </div>

          {/* Deliverables */}
          <div className="border border-neutral-200 rounded-sm p-6">
            <h3 className="text-base font-medium mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Deliverables</h3>
            {fd.deliverables?.map((d, i) => (
              <div key={i} className="py-2 border-b border-neutral-100 last:border-0">
                <span className="text-sm font-medium text-[#0A0A0A]">{d.name}</span>
                {d.description && <p className="text-xs text-neutral-500 mt-0.5">{d.description}</p>}
                {d.deadline && <p className="text-xs text-neutral-400 mt-0.5">Deadline: {d.deadline}</p>}
              </div>
            ))}
          </div>

          {/* Timeline */}
          <div className="border border-neutral-200 rounded-sm p-6">
            <h3 className="text-base font-medium mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Timeline</h3>
            <DetailRow label="Start Date" value={fd.start_date} />
            <DetailRow label="End Date" value={fd.end_date} />
            <DetailRow label="Milestones" value={fd.milestones} />
          </div>

          {/* Budget */}
          <div className="border border-neutral-200 rounded-sm p-6">
            <h3 className="text-base font-medium mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Budget & Payment</h3>
            <DetailRow label="Total Budget" value={`${fd.total_budget} ${fd.currency}`} />
            <DetailRow label="Payment Terms" value={fd.payment_terms} />
          </div>

          {/* Terms */}
          <div className="border border-neutral-200 rounded-sm p-6">
            <h3 className="text-base font-medium mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Terms & Conditions</h3>
            <DetailRow label="Warranty" value={fd.warranty} />
            <DetailRow label="SLA" value={fd.sla} />
            <DetailRow label="Penalties" value={fd.penalties} />
          </div>
        </div>

        {/* Right column: Validation */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-20 bg-[#0A0A0A] rounded-sm border border-neutral-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                AI Validation
              </span>
              {vr && (
                <Badge
                  className={`rounded-sm text-[10px] ${
                    vr.overall_status === "pass"
                      ? "bg-green-500/10 text-green-400 border-green-500/20"
                      : "bg-red-500/10 text-red-400 border-red-500/20"
                  }`}
                >
                  {vr.overall_status === "pass" ? "Passed" : "Failed"}
                </Badge>
              )}
            </div>

            {vr?.checks?.map((check, i) => (
              <div key={i} className="flex items-start gap-2 py-1.5">
                <div className="shrink-0 mt-0.5">{STATUS_ICONS[check.status]}</div>
                <div>
                  <div className="text-xs font-medium text-neutral-300" style={{ fontFamily: 'var(--font-mono)' }}>
                    {check.section}
                  </div>
                  <div className="text-[11px] text-neutral-500" style={{ fontFamily: 'var(--font-mono)' }}>
                    {check.message}
                  </div>
                </div>
              </div>
            ))}

            {vr?.summary && (
              <div className="mt-4 pt-3 border-t border-neutral-800">
                <p className="text-[11px] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                  {vr.summary}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
