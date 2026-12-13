import { Link } from "react-router-dom";
import { BrandMark } from "./Navbar";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-base font-display font-bold text-slate-900"
            >
              <BrandMark />
              <span>BriefReady</span>
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed">
              Evidence-verified project brief review and requirement clarification for
              agencies, freelancers, and product teams.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Home
            </Link>
            <Link to="/analyze" className="hover:text-slate-900 transition-colors">
              Analyze Project
            </Link>
            <Link to="/workspace/analysis" className="hover:text-slate-900 transition-colors">
              Workspace
            </Link>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Privacy notice: Submitted project requests are transmitted to the server AI
            provider for analysis and kept only in temporary session state—never stored
            permanently.
          </p>
          <p className="shrink-0 tabular-nums">© {new Date().getFullYear()} BriefReady</p>
        </div>
      </div>
    </footer>
  );
}
