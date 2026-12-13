import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "./context/ThemeContext";
import { BriefProvider } from "./context/BriefContext";
import { ToastRegion } from "./components/MotionPrimitives";
import { LandingPage } from "./pages/LandingPage";
import { AnalyzeInputPage } from "./pages/AnalyzeInputPage";
import { WorkspaceLayout } from "./components/WorkspaceLayout";
import { OverviewDashboardPage } from "./pages/OverviewDashboardPage";
import { AnalysisDashboardPage } from "./pages/AnalysisDashboardPage";
import { EvidenceViewPage } from "./pages/EvidenceViewPage";
import { RiskAnalysisPage } from "./pages/RiskAnalysisPage";
import { RecommendationsPage } from "./pages/RecommendationsPage";
import { ClientQuestionsPage } from "./pages/ClientQuestionsPage";
import { DeliverablesChecklistPage } from "./pages/DeliverablesChecklistPage";
import { FinalBriefPage } from "./pages/FinalBriefPage";
import { ExportCenterPage } from "./pages/ExportCenterPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BriefProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/analyze" element={<AnalyzeInputPage />} />

              <Route path="/workspace" element={<WorkspaceLayout />}>
                <Route index element={<Navigate to="/workspace/overview" replace />} />
                <Route path="overview" element={<OverviewDashboardPage />} />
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
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastRegion />
          </BrowserRouter>
        </BriefProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
