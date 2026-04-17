import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import SOWFormPage from "@/pages/SOWFormPage";
import DashboardPage from "@/pages/DashboardPage";
import SOWDetailPage from "@/pages/SOWDetailPage";
import { FileText, ListChecks } from "@phosphor-icons/react";

function Navbar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav
      data-testid="main-navbar"
      className="sticky top-0 z-50 bg-white border-b border-neutral-200"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between h-14">
        <Link to="/" className="flex items-center gap-2 group" data-testid="logo-link">
          <div className="w-7 h-7 bg-[#E50000] rounded-sm flex items-center justify-center">
            <span className="text-white font-bold text-xs" style={{ fontFamily: 'var(--font-heading)' }}>A</span>
          </div>
          <span
            className="text-lg font-bold tracking-tight text-[#0A0A0A]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Airtel SCM
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <Link
            to="/"
            data-testid="nav-create-sow"
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-sm transition-colors ${
              isActive("/")
                ? "bg-neutral-100 text-[#0A0A0A]"
                : "text-[#4B5563] hover:text-[#0A0A0A] hover:bg-neutral-50"
            }`}
          >
            <FileText size={16} weight="bold" />
            Create SOW
          </Link>
          <Link
            to="/dashboard"
            data-testid="nav-dashboard"
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-sm transition-colors ${
              isActive("/dashboard")
                ? "bg-neutral-100 text-[#0A0A0A]"
                : "text-[#4B5563] hover:text-[#0A0A0A] hover:bg-neutral-50"
            }`}
          >
            <ListChecks size={16} weight="bold" />
            Dashboard
          </Link>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white">
        <Navbar />
        <Routes>
          <Route path="/" element={<SOWFormPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/sow/:id" element={<SOWDetailPage />} />
        </Routes>
        <Toaster position="top-right" />
      </div>
    </BrowserRouter>
  );
}

export default App;
