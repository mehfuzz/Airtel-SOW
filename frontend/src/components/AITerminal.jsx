import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightning, CheckCircle, XCircle, Warning, ArrowClockwise, PaperPlaneTilt, CircleNotch } from "@phosphor-icons/react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const STATUS_ICONS = {
  pass: <CheckCircle size={16} weight="fill" className="text-green-400" />,
  fail: <XCircle size={16} weight="fill" className="text-red-400" />,
  warning: <Warning size={16} weight="fill" className="text-amber-400" />,
};

const STATUS_COLORS = {
  pass: "text-green-400",
  fail: "text-red-400",
  warning: "text-amber-400",
};

export default function AITerminal({
  formData,
  validationResult,
  setValidationResult,
  isValidating,
  setIsValidating,
  isSubmitting,
  setIsSubmitting,
  submitted,
  setSubmitted,
  onReset,
}) {
  const [logs, setLogs] = useState([]);

  const addLog = (text) => {
    setLogs(prev => [...prev, { text, time: new Date().toLocaleTimeString() }]);
  };

  const runValidation = async () => {
    setIsValidating(true);
    setValidationResult(null);
    setLogs([]);

    addLog("Initializing AI validation engine...");
    await new Promise(r => setTimeout(r, 500));
    addLog("Analyzing form data...");

    try {
      const res = await axios.post(`${API}/sow/validate`, formData);
      addLog("Validation complete.");
      setValidationResult(res.data);

      if (res.data.overall_status === "pass") {
        addLog("STATUS: ALL CHECKS PASSED");
        toast.success("AI validation passed! You can now submit.");
      } else {
        addLog("STATUS: VALIDATION FAILED - Fix issues and retry");
        toast.error("Validation failed. Please review the issues.");
      }
    } catch (err) {
      addLog("ERROR: Validation request failed.");
      toast.error("Validation failed. Please try again.");
      setValidationResult(null);
    } finally {
      setIsValidating(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    addLog("Submitting SOW to Airtel SCM...");

    try {
      const res = await axios.post(`${API}/sow/submit`, formData);
      addLog(`SOW submitted. ID: ${res.data.id}`);
      toast.success("SOW submitted successfully!");
      setSubmitted(true);
    } catch (err) {
      addLog("ERROR: Submission failed.");
      toast.error(err.response?.data?.detail || "Submission failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewSOW = () => {
    setLogs([]);
    onReset();
  };

  const passed = validationResult?.overall_status === "pass";

  return (
    <div className="lg:sticky lg:top-20" data-testid="ai-terminal">
      <div className="bg-[#0A0A0A] rounded-sm border border-neutral-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Lightning size={16} weight="fill" className="text-[#E50000]" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
              AI Validation
            </span>
          </div>
          {validationResult && (
            <Badge
              data-testid="validation-status-badge"
              className={`rounded-sm text-[10px] uppercase tracking-wider ${
                passed
                  ? "bg-green-500/10 text-green-400 border-green-500/20"
                  : "bg-red-500/10 text-red-400 border-red-500/20"
              }`}
            >
              {passed ? "Passed" : "Failed"}
            </Badge>
          )}
        </div>

        {/* Terminal body */}
        <div className="p-5 min-h-[300px] max-h-[70vh] overflow-y-auto terminal-scroll">
          {/* Logs */}
          {logs.length === 0 && !validationResult && (
            <div className="text-neutral-600 text-sm text-center py-12" style={{ fontFamily: 'var(--font-mono)' }}>
              <Lightning size={32} className="mx-auto mb-3 text-neutral-700" />
              Run AI validation to check<br />your SOW before submission
            </div>
          )}

          <AnimatePresence>
            {logs.map((log, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
                className="flex gap-2 mb-1.5"
              >
                <span className="text-neutral-600 text-[11px] shrink-0" style={{ fontFamily: 'var(--font-mono)' }}>
                  {log.time}
                </span>
                <span className="text-neutral-300 text-[11px]" style={{ fontFamily: 'var(--font-mono)' }}>
                  {log.text}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Validation Results */}
          {validationResult && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-4 space-y-2"
            >
              <div className="border-t border-neutral-800 pt-3 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500" style={{ fontFamily: 'var(--font-mono)' }}>
                  Validation Results
                </span>
              </div>
              {validationResult.checks?.map((check, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-start gap-2 py-1.5"
                  data-testid={`validation-check-${i}`}
                >
                  <div className="shrink-0 mt-0.5">{STATUS_ICONS[check.status]}</div>
                  <div>
                    <div className={`text-xs font-medium ${STATUS_COLORS[check.status]}`} style={{ fontFamily: 'var(--font-mono)' }}>
                      {check.section}
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5" style={{ fontFamily: 'var(--font-mono)' }}>
                      {check.message}
                    </div>
                  </div>
                </motion.div>
              ))}

              {validationResult.summary && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="mt-4 pt-3 border-t border-neutral-800"
                >
                  <p className="text-[11px] text-neutral-400" style={{ fontFamily: 'var(--font-mono)' }}>
                    {validationResult.summary}
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Spinning indicator */}
          {isValidating && (
            <div className="flex items-center gap-2 mt-3">
              <CircleNotch size={14} className="text-[#E50000] animate-spin" />
              <span className="text-[11px] text-neutral-500" style={{ fontFamily: 'var(--font-mono)' }}>
                Processing...
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-neutral-800 space-y-2">
          {submitted ? (
            <Button
              data-testid="new-sow-btn"
              className="w-full rounded-sm bg-neutral-800 hover:bg-neutral-700 text-white"
              onClick={handleNewSOW}
            >
              <ArrowClockwise size={16} className="mr-2" />
              Create New SOW
            </Button>
          ) : (
            <>
              <Button
                data-testid="ai-validation-trigger"
                className="w-full rounded-sm bg-[#E50000] hover:bg-[#CC0000] text-white font-medium"
                onClick={runValidation}
                disabled={isValidating || isSubmitting}
              >
                {isValidating ? (
                  <>
                    <CircleNotch size={16} className="mr-2 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <Lightning size={16} weight="fill" className="mr-2" />
                    {validationResult ? "Re-validate" : "Initialize AI Check"}
                  </>
                )}
              </Button>

              {passed && !submitted && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <Button
                    data-testid="sow-submit-btn"
                    className="w-full rounded-sm bg-green-600 hover:bg-green-700 text-white font-medium"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <CircleNotch size={16} className="mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <PaperPlaneTilt size={16} weight="fill" className="mr-2" />
                        Submit SOW
                      </>
                    )}
                  </Button>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
