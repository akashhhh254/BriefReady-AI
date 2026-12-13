import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const duration = prefersReduced ? 600 : 2000;
    const timer = setTimeout(onComplete, duration);
    return () => clearTimeout(timer);
  }, [onComplete, prefersReduced]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReduced ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 px-6"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: prefersReduced ? 0 : 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center"
      >
        <div className="w-16 h-16 rounded-2xl bg-blue-700 shadow-lg shadow-blue-700/20 flex items-center justify-center mb-5">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6.5 8H17.5M6.5 12H13.5M6.5 16H10.5"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M14 14.5L16.25 16.75L19.5 12.5"
              stroke="#93C5FD"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="font-display font-bold tracking-tight text-4xl sm:text-5xl text-slate-900">
          BriefReady
        </h1>

        <p className="mt-2.5 text-sm sm:text-base text-slate-600 font-medium">
          Turn Your Ideas Into Clear Project Briefs.
        </p>

        {/* Subtle loading bar */}
        <div className="mt-8 w-44 h-1 rounded-full bg-slate-200 overflow-hidden">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{
              duration: prefersReduced ? 0.4 : 1.75,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="h-full bg-blue-700 rounded-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
