import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { BrandMark } from "./Navbar";

export function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const navigate = useNavigate();

  const jumpTo = (id: string) => {
    navigate(`/#${id}`);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  return (
    <>
      <footer className="no-print border-t border-slate-200 bg-slate-50">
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
                Turn Your Ideas Into Clear Project Briefs. Built for freelancers,
                developers, designers, consultants, project managers, and business owners.
              </p>
            </div>

            <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
              <button
                type="button"
                onClick={() => jumpTo("about")}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => jumpTo("features")}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => jumpTo("how-it-works")}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => jumpTo("contact")}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="hover:text-blue-700 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
            </nav>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              Privacy notice: Client requests are processed securely via server-side AI
              and kept only in temporary browser session state—never stored permanently.
            </p>
            <p className="shrink-0 tabular-nums">
              © {new Date().getFullYear()} BriefReady. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {privacyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-xs p-4"
        >
          <div className="max-w-lg w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2
                id="privacy-title"
                className="text-lg font-display font-bold text-slate-900"
              >
                BriefReady Privacy Policy (MVP)
              </h2>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                aria-label="Close privacy policy"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong>Temporary Session Processing:</strong> Submitted client project
                descriptions are sent over an encrypted server route to the configured AI
                provider solely to generate your analysis.
              </p>
              <p>
                <strong>No Permanent Database Storage:</strong> In this MVP, BriefReady does
                not store client requests, generated briefs, or exported reports in a
                permanent database. Session history lives only in your browser tab&apos;s{" "}
                <code className="font-mono text-xs">sessionStorage</code> and can be cleared
                anytime.
              </p>
              <p>
                <strong>Evidence Integrity:</strong> All Confirmed requirements are checked
                verbatim against your submitted request before being shown or exported.
              </p>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
