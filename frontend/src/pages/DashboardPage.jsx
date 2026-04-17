import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Eye, Calendar, CurrencyDollar } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function DashboardPage() {
  const [sows, setSows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSOWs = async () => {
      try {
        const res = await axios.get(`${API}/sow/list`);
        setSows(res.data);
      } catch (err) {
        console.error("Failed to load SOWs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSOWs();
  }, []);

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-8">
      <div className="mb-8">
        <h1
          className="text-3xl sm:text-4xl font-black tracking-tight leading-none text-[#0A0A0A]"
          style={{ fontFamily: 'var(--font-heading)' }}
          data-testid="dashboard-title"
        >
          SOW Dashboard
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]" style={{ fontFamily: 'var(--font-body)' }}>
          All submitted Statements of Work for Airtel SCM buyers.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-40 bg-neutral-100 rounded-sm animate-pulse" />
          ))}
        </div>
      ) : sows.length === 0 ? (
        <div className="text-center py-20" data-testid="dashboard-empty">
          <p className="text-neutral-400 text-sm" style={{ fontFamily: 'var(--font-body)' }}>
            No SOWs submitted yet.
          </p>
          <Link
            to="/"
            className="inline-block mt-4 px-4 py-2 bg-[#E50000] text-white text-sm font-medium rounded-sm hover:bg-[#CC0000] transition-colors"
            data-testid="create-first-sow-link"
          >
            Create your first SOW
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="sow-grid">
          {sows.map((sow, i) => (
            <motion.div
              key={sow.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Link
                to={`/sow/${sow.id}`}
                className="block border border-neutral-200 rounded-sm p-5 hover:border-neutral-300 hover:bg-neutral-50 transition-all group"
                data-testid={`sow-card-${sow.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3
                    className="text-base font-medium text-[#0A0A0A] tracking-tight group-hover:text-[#E50000] transition-colors line-clamp-1"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {sow.form_data?.project_title || "Untitled SOW"}
                  </h3>
                  <Badge className="rounded-sm text-[10px] bg-green-500/10 text-green-700 border-green-200 shrink-0 ml-2">
                    {sow.status}
                  </Badge>
                </div>

                <p className="text-xs text-neutral-500 mb-3 line-clamp-2" style={{ fontFamily: 'var(--font-body)' }}>
                  {sow.form_data?.vendor_name} &middot; {sow.form_data?.department}
                </p>

                <div className="flex items-center gap-4 text-xs text-neutral-400">
                  <span className="flex items-center gap-1">
                    <CurrencyDollar size={12} />
                    {sow.form_data?.total_budget} {sow.form_data?.currency}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {formatDate(sow.created_at)}
                  </span>
                  <span className="flex items-center gap-1 ml-auto text-neutral-400 group-hover:text-[#E50000] transition-colors">
                    <Eye size={12} />
                    View
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
