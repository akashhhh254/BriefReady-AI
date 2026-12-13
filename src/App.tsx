import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { BriefProvider } from "./context/BriefContext";
import { LandingPage } from "./pages/LandingPage";
import { AnalyzeInputPage } from "./pages/AnalyzeInputPage";
import { WorkspaceLayout } from "./components/WorkspaceLayout";
import { AnalysisDashboardPage } from "./pages/AnalysisDashboardPage";
import { EvidenceViewPage } from "./pages/EvidenceViewPage";
import { ClientQuestionsPage } from "./pages/ClientQuestionsPage";
import { DeliverablesChecklistPage } from "./pages/DeliverablesChecklistPage";
import { FinalBriefPage } from "./pages/FinalBriefPage";

export default function App() {
  return (
    <BriefProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/analyze" element={<AnalyzeInputPage />} />

          <Route path="/workspace" element={<WorkspaceLayout />}>
            <Route index element={<Navigate to="/workspace/analysis" replace />} />
            <Route path="analysis" element={<AnalysisDashboardPage />} />
            <Route path="evidence" element={<EvidenceViewPage />} />
            <Route path="questions" element={<ClientQuestionsPage />} />
            <Route path="deliverables" element={<DeliverablesChecklistPage />} />
            <Route path="brief" element={<FinalBriefPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </BriefProvider>
  );
}
