// React Router configuration

import { lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { MainLayout } from "./layouts/MainLayout";
import { LandingPage } from "./pages/LandingPage";
import { ProtectedRoute } from "./components/ProtectedRoute";

function lazyNamed<T extends Record<string, any>>(
  loader: () => Promise<T>,
  name: keyof T,
) {
  return lazy(() =>
    loader().then((mod) => ({ default: mod[name] as ComponentType<any> })),
  );
}

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-sky-500 border-t-transparent" />
    </div>
  );
}

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

const SignUpPage = lazy(() => import("./pages/SignUpPage"));
const SignInPage = lazy(() => import("./pages/SignInPage"));

const GraduateDashboard = lazyNamed(() => import("./pages/graduate/GraduateDashboard"), "GraduateDashboard");
const JobRecommendations = lazyNamed(() => import("./pages/graduate/JobRecommendations"), "JobRecommendations");
const AiFeedback = lazyNamed(() => import("./pages/graduate/AiFeedback"), "AiFeedback");
const MyApplications = lazyNamed(() => import("./pages/graduate/MyApplications"), "MyApplications");
const CareerInsights = lazyNamed(() => import("./pages/graduate/CareerInsights"), "CareerInsights");
const Settings = lazyNamed(() => import("./pages/graduate/Settings"), "Settings");

const CompanyDashboard = lazyNamed(() => import("./pages/company/CompanyDashboard"), "CompanyDashboard");
const PostJob = lazyNamed(() => import("./pages/company/PostJob"), "PostJob");
const CandidateMatching = lazyNamed(() => import("./pages/company/CandidateMatching"), "CandidateMatching");
const CompanyAnalytics = lazyNamed(() => import("./pages/company/CompanyAnalytics"), "CompanyAnalytics");
const DraftJobs = lazyNamed(() => import("./pages/company/DraftJobs"), "DraftJobs");
const CompanyJobs = lazyNamed(() => import("./pages/company/CompanyJobs"), "CompanyJobs");
const ApplicantsPage = lazyNamed(() => import("./pages/company/ApplicantsPage"), "ApplicantsPage");
const ScreeningPage = lazyNamed(() => import("./pages/company/ScreeningPage"), "ScreeningPage");
const HiredPage = lazyNamed(() => import("./pages/company/HiredPage"), "HiredPage");

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/signup",
    element: withSuspense(<SignUpPage />),
  },
  {
    path: "/signin",
    element: withSuspense(<SignInPage />),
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
