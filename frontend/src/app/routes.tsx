// React Router configuration

import { createBrowserRouter, Navigate } from "react-router";
import { MainLayout } from "./layouts/MainLayout";
import { LandingPage } from "./pages/LandingPage";
import { GraduateDashboard } from "./pages/graduate/GraduateDashboard";
import { JobRecommendations } from "./pages/graduate/JobRecommendations";
import { AiFeedback } from "./pages/graduate/AiFeedback";
import { MyApplications } from "./pages/graduate/MyApplications";
import { CareerInsights } from "./pages/graduate/CareerInsights";
import { CompanyDashboard } from "./pages/company/CompanyDashboard";
import { PostJob } from "./pages/company/PostJob";
import { CandidateMatching } from "./pages/company/CandidateMatching";
import { CompanyAnalytics } from "./pages/company/CompanyAnalytics";
import { Settings } from "./pages/graduate/Settings";
import SignUpPage from "./pages/SignUpPage";
import SignInPage from "./pages/SignInPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DraftJobs } from "./pages/company/DraftJobs";
import { CompanyJobs } from "./pages/company/CompanyJobs";
import { ApplicantsPage } from "./pages/company/ApplicantsPage";
import { ScreeningPage } from "./pages/company/ScreeningPage";
import { HiredPage } from "./pages/company/HiredPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/signup",
    element: <SignUpPage />,
  },
  {
    path: "/signin",
    element: <SignInPage />,
  },
  {
    path: "/jobs",
    element: <Navigate to="/graduate/jobs" replace />,
  },
  {
    path: "/graduate",
    element: (
      <ProtectedRoute allowedRole="Worker">
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <GraduateDashboard /> },
      { path: "jobs", element: <JobRecommendations /> },
      { path: "applications", element: <MyApplications /> },
      { path: "insights", element: <CareerInsights /> },
      { path: "settings", element: <Settings /> },
      { path: "ai-feedback", element: <AiFeedback /> },
    ],
  },
  {
    path: "/company",
    element: (
      <ProtectedRoute allowedRole="Company">
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <CompanyDashboard /> },
      { path: "jobs", element: <CompanyJobs /> },
      { path: "applicants", element: <ApplicantsPage /> },
      { path: "screening", element: <ScreeningPage /> },
      { path: "hired", element: <HiredPage /> },
      { path: "post-job", element: <PostJob /> },
      { path: "drafts", element: <DraftJobs /> },
      { path: "candidates", element: <CandidateMatching /> },
      { path: "analytics", element: <CompanyAnalytics /> },
      { path: "settings", element: <Settings /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
