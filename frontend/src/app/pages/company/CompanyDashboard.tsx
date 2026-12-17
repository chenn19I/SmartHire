import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

import { CandidateProfileModal } from "../../components/CandidateProfileModal";

import { Button } from "../../components/ui/button";

import { Badge } from "../../components/ui/badge";

import {
  Users,
  Briefcase,
  UserCheck,
  Clock,
  Award,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { useNavigate } from "react-router";

import { useApp } from "../../context/AppContext";
import { getStorageUrl } from "../../../lib/api";

export function CompanyDashboard() {
  const navigate = useNavigate();

  const { state, updateApplicationStatus, updateApplicationStatusBulk } = useApp();

  const currentUser = state.currentUser;

  // Loading states untuk quick actions
  const [loadingPending, setLoadingPending] = useState(false);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  
  const [selectedApp, setSelectedApp] = useState<any>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  /* =========================
     COMPANY APPLICATIONS
     FIX: state.applications sudah diisi oleh fetchCompanyApplications
          yang hanya berisi lamaran milik company ini — tidak perlu filter
          berdasarkan job.recruiterId lagi (sudah difilter di backend).
          Tapi untuk keamanan, kita tetap filter berdasarkan job.id yang
          ada di state.jobs milik company ini.
  ========================= */

  const companyJobs = state.jobs.filter((job: any) => {
    if (!currentUser) return false;
    return (
      Number(job.recruiterId) === Number(currentUser.id) &&
      job.status !== "Draft" &&
      job.status !== "Closed"
    );
  });

  // FIX: gunakan app.jobId (alias yang sudah diisi di context)
  // Jika companyJobs kosong (recruiterId belum match), fallback ke semua applications
  // yang memang sudah difilter backend untuk company ini
  const companyApplications =
    companyJobs.length > 0
      ? state.applications.filter((app: any) =>
          companyJobs.some((job) => job.id === app.jobId),
        )
      : state.applications; // fallback: backend sudah filter by company

  /* =========================
     STATS
  ========================= */

  const activeJobs = companyJobs.length;

  const totalApplicants = companyApplications.length;

  const screeningCount = companyApplications.filter(
    (app: any) => app.status === "Screening",
  ).length;

  const hiredCount = companyApplications.filter(
    (app: any) => app.status === "Hired",
  ).length;

  const pendingCount = companyApplications.filter(
    (app: any) => app.status === "Applied",
  ).length;

  /* =========================
     TOP CANDIDATES
     FIX: sort by matchScore, ambil top 5
  ========================= */

  const topCandidates = [...companyApplications]
    .sort((a: any, b: any) => (b.matchScore ?? 0) - (a.matchScore ?? 0))
    .slice(0, 5);

  /* =========================
     CHART DATA
     FIX: gunakan app.jobId bukan app.job?.id (sudah jadi alias)
  ========================= */

  const applicationTrends = companyJobs.map((job: any) => ({
    name: job.title.length > 15 ? job.title.slice(0, 15) + "…" : job.title,
    applicants: companyApplications.filter(
      (app: any) => app.jobId === job.id,
    ).length,
  }));

  // FIX: candidate name dari workerProfile, bukan state.users
  const matchQuality = companyApplications.map((app: any) => ({
    candidate:
      app.workerProfile?.full_name ||
      app.workerProfile?.username ||
      "Candidate",
    score: app.matchScore ?? 0,
  }));

  /* =========================
     COMPANY NAME
  ========================= */

  const companyName =
    currentUser?.companyName || currentUser?.username || "Company";

  return (
    <div className="p-6 space-y-6">
      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-sm px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-2">
          {toast}
        </div>
      )}

      {/* WELCOME */}
      <div>
        <h1 className="text-3xl font-semibold dark:text-white">
          Welcome back, {companyName}! 👋
        </h1>

        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Here's your realtime hiring overview
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {/* ACTIVE JOBS */}
        <Card
          className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all"
          onClick={() => navigate("/company/jobs")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Jobs</p>

                <h2 className="text-3xl font-bold dark:text-white">
                  {activeJobs}
                </h2>

                <p className="text-xs text-blue-500 mt-2">
                  Click to view all jobs
                </p>
              </div>

              <Briefcase className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        {/* TOTAL APPLICANTS */}
        <Card
          className="cursor-pointer hover:border-green-500 hover:shadow-md transition-all"
          onClick={() => navigate("/company/applicants")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Applicants</p>

                <h2 className="text-3xl font-bold dark:text-white">
                  {totalApplicants}
                </h2>

                <p className="text-xs text-green-500 mt-2">
                  Click to view applicants
                </p>
              </div>

              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        {/* SCREENING */}
        <Card
          className="cursor-pointer hover:border-yellow-500 hover:shadow-md transition-all"
          onClick={() => navigate("/company/screening")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">In Screening</p>

                <h2 className="text-3xl font-bold dark:text-white">
                  {screeningCount}
                </h2>

                <p className="text-xs text-yellow-500 mt-2">
                  Click to review candidates
                </p>
              </div>

              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        {/* HIRED */}
        <Card
          className="cursor-pointer hover:border-purple-500 hover:shadow-md transition-all"
          onClick={() => navigate("/company/hired")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Hired This Month</p>

                <h2 className="text-3xl font-bold dark:text-white">
                  {hiredCount}
                </h2>

                <p className="text-xs text-purple-500 mt-2">
                  Click to view hired candidates
                </p>
              </div>

              <UserCheck className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* TOP CANDIDATES + QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TOP CANDIDATES */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top Matched Candidates</CardTitle>

              <CardDescription>
                Realtime applicants based on job applications
              </CardDescription>
            </div>

            <Button
              onClick={() => navigate("/company/applicants")}
              variant="ghost"
            >
              View All
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            {topCandidates.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                <p>No applicants yet</p>
              </div>
            )}

            {topCandidates.map((app: any) => {
              // FIX: ambil data dari workerProfile, bukan state.users
              const workerName =
                app.workerProfile?.full_name ||
                app.workerProfile?.username ||
                "Candidate";

              const workerEmail = app.workerProfile?.email || "";

              const workerSkills: string[] =
                app.workerProfile?.skills || [];

              const jobTitle = app.job?.job_title || "Unknown Position";

              return (
                <div
                  key={app.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-xl p-4"
                >
                  <div className="flex items-start gap-4">
                    {/* AVATAR */}
                    {app.workerProfile?.profile_photo ? (
                      <img
                        src={getStorageUrl(app.workerProfile.profile_photo) || ""}
                        alt={workerName}
                        className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                        {workerName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <h3 className="font-semibold dark:text-white">
                            {workerName}
                          </h3>

                          <p className="text-sm text-gray-500">{jobTitle}</p>
                        </div>

                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 shrink-0">
                          {app.matchScore ?? 0}% match
                        </Badge>
                      </div>

                      {/* STATUS */}
                      <div className="mt-1">
                        <Badge variant="outline" className="text-xs">
                          {app.status}
                        </Badge>
                      </div>

                      {/* SKILLS */}
                      {workerSkills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {workerSkills.slice(0, 5).map((skill: string) => (
                            <Badge key={skill} variant="outline">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* ACTIONS */}
                      <div className="flex gap-2 mt-4 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedApp(app)}
                        >
                          View Profile
                        </Button>
                        {app.status === "Applied" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              updateApplicationStatus(app.id, "Screening")
                            }
                          >
                            Review Candidate
                          </Button>
                        )}

                        {app.status === "Screening" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() =>
                                updateApplicationStatus(app.id, "Interview")
                              }
                            >
                              Schedule Interview
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                updateApplicationStatus(app.id, "Offered")
                              }
                            >
                              Send Offer
                            </Button>
                          </>
                        )}

                        {app.status === "Interview" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              updateApplicationStatus(app.id, "Hired")
                            }
                          >
                            Hire
                          </Button>
                        )}

                        {(app.status === "Applied" ||
                          app.status === "Screening" ||
                          app.status === "Interview") && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              updateApplicationStatus(app.id, "Rejected")
                            }
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* QUICK ACTIONS */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>

            <CardDescription>Manage your hiring process</CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            {/* POST JOB */}
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => navigate("/company/post-job")}
            >
              <Briefcase className="w-4 h-4 mr-2" />
              Post New Job
            </Button>

            {/* REVIEW */}
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => navigate("/company/candidates")}
            >
              <Users className="w-4 h-4 mr-2" />
              Review Candidates
            </Button>

            {/* PENDING APPROVALS */}
            <Button
              className="w-full justify-start"
              variant="outline"
              disabled={loadingPending || pendingCount === 0}
              onClick={async () => {
                const pendingIds = companyApplications
                  .filter((app: any) => app.status === "Applied")
                  .map((app: any) => app.id);

                if (pendingIds.length === 0) {
                  showToast("No pending approvals");
                  return;
                }

                setLoadingPending(true);
                try {
                  await updateApplicationStatusBulk(pendingIds, "Screening");
                  showToast(`${pendingIds.length} applicant(s) moved to Screening`);
                } finally {
                  setLoadingPending(false);
                }
              }}
            >
              {loadingPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mr-2" />
              )}
              Pending Approvals ({pendingCount})
            </Button>

            {/* SEND OFFERS */}
            <Button
              className="w-full justify-start"
              variant="outline"
              disabled={loadingOffers || screeningCount === 0}
              onClick={async () => {
                const screeningIds = companyApplications
                  .filter((app: any) => app.status === "Screening")
                  .map((app: any) => app.id);

                if (screeningIds.length === 0) {
                  showToast("No candidates in screening");
                  return;
                }

                setLoadingOffers(true);
                try {
                  await updateApplicationStatusBulk(screeningIds, "Offered");
                  showToast(`Offer sent to ${screeningIds.length} candidate(s)`);
                } finally {
                  setLoadingOffers(false);
                }
              }}
            >
              {loadingOffers ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Award className="w-4 h-4 mr-2" />
              )}
              Send Offers ({screeningCount})
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* APPLICATION TREND */}
        <Card>
          <CardHeader>
            <CardTitle>Application Trends</CardTitle>
            <CardDescription>Applicants per job posting</CardDescription>
          </CardHeader>

          <CardContent>
            {applicationTrends.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={applicationTrends}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                  <XAxis dataKey="name" className="text-xs text-slate-500 dark:text-slate-400" stroke="currentColor" />
                  <YAxis className="text-xs text-slate-500 dark:text-slate-400" stroke="currentColor" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      borderColor: "var(--border)",
                      color: "var(--popover-foreground)",
                      borderRadius: "0.75rem",
                    }}
                    itemStyle={{ color: "var(--popover-foreground)" }}
                    labelStyle={{ color: "var(--popover-foreground)" }}
                  />
                  <Bar dataKey="applicants" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* MATCH QUALITY */}
        <Card>
          <CardHeader>
            <CardTitle>Match Quality</CardTitle>
            <CardDescription>Matching score per candidate</CardDescription>
          </CardHeader>

          <CardContent>
            {matchQuality.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-gray-400">
                No data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={matchQuality}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                  <XAxis dataKey="candidate" className="text-xs text-slate-500 dark:text-slate-400" stroke="currentColor" />
                  <YAxis className="text-xs text-slate-500 dark:text-slate-400" stroke="currentColor" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      borderColor: "var(--border)",
                      color: "var(--popover-foreground)",
                      borderRadius: "0.75rem",
                    }}
                    itemStyle={{ color: "var(--popover-foreground)" }}
                    labelStyle={{ color: "var(--popover-foreground)" }}
                  />
                  <Bar dataKey="score" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <CandidateProfileModal
        candidate={selectedApp?.workerProfile || null}
        jobTitle={selectedApp?.job?.job_title}
        matchScore={selectedApp?.matchScore}
        status={selectedApp?.status}
        onClose={() => setSelectedApp(null)}
      />
    </div>
  );
}