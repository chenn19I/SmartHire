// Company Analytics page

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

import { Badge } from "../../components/ui/badge";

import {
  Users,
  TrendingUp,
  Clock,
  CheckCircle2,
  Award,
  Target,
} from "lucide-react";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { useApp } from "../../context/AppContext";

export function CompanyAnalytics() {
  const { state } = useApp();

  const currentUser = state.currentUser;

  /* =========================
     COMPANY JOBS
  ========================= */

  const companyJobs = state.jobs.filter((job: any) => {
    if (!currentUser) return false;
    return Number(job.recruiterId) === Number(currentUser.id);
  });

  /* =========================
     APPLICATIONS
  ========================= */

  const companyApplications =
    companyJobs.length > 0
      ? state.applications.filter((app: any) =>
          companyJobs.some((job) => job.id === app.jobId),
        )
      : state.applications;

  /* =========================
     KPI DATA (ALL COMPUTED FROM REAL RECORDS)
  ========================= */

  const totalApplicants = companyApplications.length;

  const appliedApplicants = companyApplications.filter(
    (app) => app.status === "Applied",
  );
  const screeningApplicants = companyApplications.filter(
    (app) => app.status === "Screening",
  );
  const interviewApplicants = companyApplications.filter(
    (app) => app.status === "Interview",
  );
  const offeredApplicants = companyApplications.filter(
    (app) => app.status === "Offered",
  );
  const hiredApplicants = companyApplications.filter(
    (app) => app.status === "Hired",
  );
  const rejectedApplicants = companyApplications.filter(
    (app) => app.status === "Rejected",
  );

  const avgMatchQuality =
    companyApplications.length > 0
      ? Math.round(
          companyApplications.reduce(
            (acc, app) => acc + (app.matchScore ?? 0),
            0,
          ) / companyApplications.length,
        )
      : 0;

  const hiredCount = hiredApplicants.length;

  const conversionRate =
    totalApplicants > 0 ? Math.round((hiredCount / totalApplicants) * 100) : 0;

  // Compute real average review response time from applied_at -> reviewed_at
  const reviewDurationsHours = companyApplications
    .map((app: any) => {
      if (!app.applied_at || !app.reviewed_at) return null;
      const start = new Date(app.applied_at).getTime();
      const end = new Date(app.reviewed_at).getTime();
      if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
      return (end - start) / (1000 * 60 * 60);
    })
    .filter((v): v is number => v !== null);

  const avgReviewLabel = (() => {
    if (reviewDurationsHours.length === 0) return "0 days";
    const avgHours =
      reviewDurationsHours.reduce((a, b) => a + b, 0) /
      reviewDurationsHours.length;
    if (avgHours < 24) return `${Math.max(1, Math.round(avgHours))} hrs`;
    return `${(avgHours / 24).toFixed(1)} days`;
  })();

  /* =========================
     MONTHLY TREND DATA
  ========================= */

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const applicationTrendData = months.map((month, index) => {
    const apps = companyApplications.filter((app) => {
      const raw = app.appliedAt || app.applied_at || "";
      if (!raw) return false;
      const appDate = new Date(raw);
      return !Number.isNaN(appDate.getTime()) && appDate.getMonth() === index;
    });

    return {
      month,
      applications: apps.length,
      hired: apps.filter((app) => app.status === "Hired").length,
    };
  });

  /* =========================
     PIPELINE STAGE DISTRIBUTION (REAL)
  ========================= */

  const pipelineData = [
    { name: "Applied", value: appliedApplicants.length, color: "#3b82f6" },
    { name: "Screening", value: screeningApplicants.length, color: "#f59e0b" },
    { name: "Interview", value: interviewApplicants.length, color: "#8b5cf6" },
    { name: "Offered", value: offeredApplicants.length, color: "#06b6d4" },
    { name: "Hired", value: hiredApplicants.length, color: "#10b981" },
    { name: "Rejected", value: rejectedApplicants.length, color: "#ef4444" },
  ].filter((stage) => stage.value > 0);

  /* =========================
     MATCH QUALITY BY JOB (REAL)
  ========================= */

  const jobPerformanceData = companyJobs
    .slice(0, 6)
    .map((job: any) => {
      const jobApps = companyApplications.filter(
        (app: any) => String(app.jobId) === String(job.id),
      );
      const avgScore =
        jobApps.length > 0
          ? Math.round(
              jobApps.reduce((sum: number, a: any) => sum + (a.matchScore ?? 0), 0) /
                jobApps.length,
            )
          : 0;
      const label =
        job.title.length > 22 ? `${job.title.slice(0, 22)}...` : job.title;
      return {
        job: label,
        avgScore,
        applicants: jobApps.length,
      };
    })
    .filter((item) => item.applicants > 0 || companyJobs.length > 0);

  /* =========================
     TOP SKILLS FROM REAL APPLICANTS
  ========================= */

  const skillFrequency: Record<string, number> = {};
  companyApplications.forEach((app) => {
    (app.workerProfile?.skills || []).forEach((skill: string) => {
      skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
    });
  });

  const topSkills = Object.entries(skillFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([skill, count]) => ({ skill, count }));

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-semibold dark:text-white">
          Analytics & Insights
        </h1>

        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Track your realtime hiring performance and trends
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* TOTAL APPLICANTS */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Applicants
                </p>

                <h3 className="text-2xl font-semibold mt-1 dark:text-white">
                  {totalApplicants}
                </h3>

                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Realtime applicant data
                </p>
              </div>

              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* MATCH QUALITY */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Avg. Match Quality
                </p>

                <h3 className="text-2xl font-semibold mt-1 dark:text-white">
                  {avgMatchQuality}%
                </h3>

                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Based on applications
                </p>
              </div>

              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AVG REVIEW TIME */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Avg. Review Time
                </p>

                <h3 className="text-2xl font-semibold mt-1 dark:text-white">
                  {avgReviewLabel}
                </h3>

                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  {reviewDurationsHours.length > 0
                    ? `Across ${reviewDurationsHours.length} reviewed`
                    : "Awaiting first review"}
                </p>
              </div>

              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CONVERSION RATE */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Hire Conversion
                </p>

                <h3 className="text-2xl font-semibold mt-1 dark:text-white">
                  {conversionRate}%
                </h3>

                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  {hiredCount} candidate{hiredCount === 1 ? "" : "s"} hired
                </p>
              </div>

              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LINE CHART */}
        <Card>
          <CardHeader>
            <CardTitle>Application & Hiring Trends</CardTitle>
            <CardDescription>Monthly realtime performance</CardDescription>
          </CardHeader>

          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={applicationTrendData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-slate-200 dark:stroke-slate-700"
                />
                <XAxis dataKey="month" className="text-xs text-slate-500 dark:text-slate-400" stroke="currentColor" />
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
                <Legend />
                <Line
                  type="monotone"
                  dataKey="applications"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Applications"
                />
                <Line
                  type="monotone"
                  dataKey="hired"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Hired"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* PIE CHART: PIPELINE STAGE DISTRIBUTION */}
        <Card>
          <CardHeader>
            <CardTitle>Pipeline Stage Distribution</CardTitle>
            <CardDescription>Live breakdown of applicant statuses</CardDescription>
          </CardHeader>

          <CardContent>
            {pipelineData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
                No applicants in pipeline yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pipelineData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={(entry) => `${entry.name}: ${entry.value}`}
                  >
                    {pipelineData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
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
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* BAR CHART: AVG MATCH QUALITY PER JOB */}
        <Card>
          <CardHeader>
            <CardTitle>Average Match Score by Job</CardTitle>
            <CardDescription>Candidate alignment across your job postings</CardDescription>
          </CardHeader>

          <CardContent>
            {jobPerformanceData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
                Post a job to see per-role match analytics
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={jobPerformanceData} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-slate-200 dark:stroke-slate-700"
                  />
                  <XAxis type="number" domain={[0, 100]} className="text-xs text-slate-500 dark:text-slate-400" stroke="currentColor" />
                  <YAxis
                    type="category"
                    dataKey="job"
                    className="text-xs text-slate-500 dark:text-slate-400"
                    stroke="currentColor"
                    width={150}
                  />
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
                  <Bar
                    dataKey="avgScore"
                    name="Avg Match %"
                    fill="#8b5cf6"
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* INSIGHTS */}
        <Card>
          <CardHeader>
            <CardTitle>AI Hiring Insights</CardTitle>
            <CardDescription>
              Realtime recommendations based on your hiring data
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* PERFORMANCE */}
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />

                <div>
                  <h4 className="font-medium text-green-900 dark:text-green-100">
                    Strong Performance
                  </h4>

                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    Your company currently has {totalApplicants} applicants with
                    an average match quality of {avgMatchQuality}%.
                  </p>
                </div>
              </div>
            </div>

            {/* RECOMMENDATION */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <Target className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />

                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">
                    Recommendation
                  </h4>

                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    {appliedApplicants.length > 0
                      ? `You have ${appliedApplicants.length} unreviewed application${appliedApplicants.length === 1 ? "" : "s"} waiting in Applied stage.`
                      : screeningApplicants.length > 0
                        ? `${screeningApplicants.length} candidate${screeningApplicants.length === 1 ? "" : "s"} are ready for Interview scheduling.`
                        : "Keep job descriptions updated with clear required skills for sharper AI match scores."}
                  </p>
                </div>
              </div>
            </div>

            {/* TOP SKILLS */}
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5" />

                <div>
                  <h4 className="font-medium text-purple-900 dark:text-purple-100">
                    Top Candidate Skills
                  </h4>

                  <p className="text-sm text-purple-700 dark:text-purple-300 mt-1">
                    Most common skills among your current applicants.
                  </p>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {topSkills.length > 0 ? (
                      topSkills.map(({ skill, count }) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill} ({count})
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs italic text-purple-700/80 dark:text-purple-300/80">
                        No applicant skill data yet.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 