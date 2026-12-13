import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

export function BrandMark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="6" fill="#1D4ED8" />
      <path
        d="M7 8.5H17M7 12H13.5M7 15.5H11"
        stroke="#FFFFFF"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M14.5 14.5L16.25 16.25L19.25 12.75"
        stroke="#BFDBFE"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <BrandMark />
          <span>BriefReady</span>
        </Link>

        {/* Zone 2: Single-line text navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link
            to="/"
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => handleSectionLink("about")}
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("how-it-works")}
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("features")}
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("future-possibilities")}
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Future Possibilities
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("contact")}
            className="hover:text-blue-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Enter Workspace CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/workspace/overview"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Enter Workspace
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => handleSectionLink("about")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("how-it-works")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("features")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("future-possibilities")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700"
          >
            Future Possibilities
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink("contact")}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700"
          >
            Contact
          </button>
          <div className="pt-2 border-t border-slate-100">
            <Link
              to="/workspace/overview"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
            >
              Enter Workspace
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
