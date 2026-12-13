import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "motion/react";
import { BriefProvider } from "./context/BriefContext";
import { ToastRegion } from "./components/MotionPrimitives";
import { SplashScreen } from "./components/SplashScreen";
import { LandingPage } from "./pages/LandingPage";
import { AnalyzeInputPage } from "./pages/AnalyzeInputPage";
import { WorkspaceLayout } from "./components/WorkspaceLayout";
import { OverviewDashboardPage } from "./pages/OverviewDashboardPage";
import { AnalysisHistoryPage } from "./pages/AnalysisHistoryPage";
import { AnalysisDashboardPage } from "./pages/AnalysisDashboardPage";
import { EvidenceViewPage } from "./pages/EvidenceViewPage";
import { RiskAnalysisPage } from "./pages/RiskAnalysisPage";
import { RecommendationsPage } from "./pages/RecommendationsPage";
import { ClientQuestionsPage } from "./pages/ClientQuestionsPage";
import { DeliverablesChecklistPage } from "./pages/DeliverablesChecklistPage";
import { FinalBriefPage } from "./pages/FinalBriefPage";
import { ExportCenterPage } from "./pages/ExportCenterPage";
import { SettingsPage } from "./pages/SettingsPage";

export default function App() {
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.location.pathname === "/";
  });

  return (
    <MotionConfig reducedMotion="user">
      <BriefProvider>
        <AnimatePresence>
          {showSplash && (
            <SplashScreen key="splash" onComplete={() => setShowSplash(false)} />
          )}
        </AnimatePresence>

        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/analyze" element={<Navigate to="/workspace/new" replace />} />

            <Route path="/workspace" element={<WorkspaceLayout />}>
              <Route index element={<Navigate to="/workspace/overview" replace />} />
              <Route path="overview" element={<OverviewDashboardPage />} />
              <Route path="new" element={<AnalyzeInputPage />} />
              <Route path="history" element={<AnalysisHistoryPage />} />
              <Route
                path="analysis"
                element={<Navigate to="/workspace/overview" replace />}
              />
              <Route path="requirements" element={<AnalysisDashboardPage />} />
              <Route path="evidence" element={<EvidenceViewPage />} />
              <Route path="risks" element={<RiskAnalysisPage />} />
              <Route path="recommendations" element={<RecommendationsPage />} />
              <Route path="questions" element={<ClientQuestionsPage />} />
              <Route path="deliverables" element={<DeliverablesChecklistPage />} />
              <Route path="brief" element={<FinalBriefPage />} />
              <Route path="export" element={<ExportCenterPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastRegion />
        </BrowserRouter>
      </BriefProvider>
    </MotionConfig>
  );
}
