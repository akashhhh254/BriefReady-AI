import { Link } from "react-router-dom";
import { BrandMark } from "./Navbar";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-base font-display font-bold text-slate-900 dark:text-white"
            >
              <BrandMark />
              <span>BriefReady</span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Turn Vague Ideas Into Clear Project Briefs. Built for freelancers,
              designers, consultants, project managers, and engineering teams.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <Link to="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Home
            </Link>
            <Link to="/analyze" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Analyze Project
            </Link>
            <Link
              to="/workspace/overview"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/workspace/export"
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              PDF Export Center
            </Link>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            Privacy notice: Client requests are processed securely via server-side AI and
            stored only in temporary browser session history—never saved permanently.
          </p>
          <p className="shrink-0 tabular-nums">© {new Date().getFullYear()} BriefReady</p>
        </div>
      </div>
    </footer>
  );
}
