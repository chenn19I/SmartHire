// src/app/pages/graduate/GraduateDashboard.tsx

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Progress } from "../../components/ui/progress";
import { Badge } from "../../components/ui/badge";
import { Label } from "../../components/ui/label";
import {
  Briefcase,
  FileText,
  CheckCircle2,
  Sparkles,
  UserCheck,
  ArrowRight,
} from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { useApp, computeProfileCompleteness } from "../../context/AppContext";

export function GraduateDashboard() {
  const { state, applyForJob } = useApp();
  const navigate = useNavigate();
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const currentUser = state.currentUser;
  const aiRec = currentUser?.aiRecommendation;
  const profileCompleteness = computeProfileCompleteness(currentUser);

  const publishedJobs = (state.jobs || []).filter(
    (job) =>
      job.status !== "Draft" &&
      job.status !== "Closed" &&
      !(job.title || "").startsWith("[DRAFT]"),
  );

  const sortedJobs = [...publishedJobs].sort((a, b) => {
    const aMatch = aiRec && a.category === aiRec ? 1 : 0;
    const bMatch = aiRec && b.category === aiRec ? 1 : 0;
    return bMatch - aMatch;
  });

  const userApplications = state.applications || [];
  const appliedJobIds = new Set(
    userApplications.map((app) => String(app.jobId || app.job?.id || "")),
  );

  const topMatches = sortedJobs.slice(0, 5);
  const screeningCount = userApplications.filter(
    (app) => app.status === "Screening" || app.status === "Interview",
  ).length;
  const extractedSkills = currentUser?.skills || [];

  const aiConfidenceStr = String(currentUser?.aiConfidence || "0")
    .replace("%", "")
    .trim();
  const aiConfNum = parseFloat(aiConfidenceStr);
  const confidenceValue = !isNaN(aiConfNum)
    ? aiConfNum <= 1 && aiConfNum > 0
      ? Math.round(aiConfNum * 100)
      : Math.round(aiConfNum)
    : 0;

  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (confidenceValue / 100) * circumference;

  const handleApply = async (jobId: string) => {
    if (appliedJobIds.has(String(jobId))) {
      toast.info("You already applied to this job");
      return;
    }
    setApplyingId(jobId);
    const result = await applyForJob(jobId);
    setApplyingId(null);

    if (result.success) {
      toast.success("Application submitted successfully!");
    } else {
      toast.error(result.error || "Failed to apply");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, {currentUser?.name || "User"}! 👋
          </h1>
          <p className="text-slate-600 dark:text-gray-400 mt-1">
            Here's your realtime career progress and opportunities
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/graduate/settings")}>
            Edit Profile
          </Button>
          <Button onClick={() => navigate("/graduate/jobs")}>
            Explore Jobs
          </Button>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card
          className="cursor-pointer hover:border-sky-400 transition-colors"
          onClick={() => navigate("/graduate/settings")}
        >
          <CardContent className="pt-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-gray-400">
                  Profile Strength
                </p>
                <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">
                  {profileCompleteness}%
                </h3>
              </div>
              <div className="w-12 h-12 bg-sky-100 dark:bg-sky-900/30 rounded-xl flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-sky-600 dark:text-sky-400" />
              </div>
            </div>
            <Progress value={profileCompleteness} className="h-2" />
            <p className="text-xs text-sky-600 flex items-center gap-1">
              {profileCompleteness < 100
                ? "Complete profile for higher matches"
                : "Profile complete!"}
              <ArrowRight className="w-3 h-3" />
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:border-emerald-400 transition-colors"
          onClick={() => navigate("/graduate/jobs")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-gray-400">
                  Available Jobs
                </p>
                <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">
                  {publishedJobs.length}
                </h3>
              </div>
              <div className="w-12 h-12 bg-emerald-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-emerald-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-xs text-emerald-600 dark:text-green-400 mt-4">
              Realtime company job posts
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:border-purple-400 transition-colors"
          onClick={() => navigate("/graduate/applications")}
        >
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-gray-400">
                  My Applications
                </p>
                <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white">
                  {userApplications.length}
                </h3>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-gray-400 mt-4">
              {screeningCount} in screening / interview
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI RESUME ANALYSIS */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-600" />
              AI Resume Analysis
            </CardTitle>
            <CardDescription>
              Insights and recommendations generated by SmartHire AI from your CV
            </CardDescription>
          </div>
          {currentUser?.cvFileName && (
            <Link to="/graduate/ai-feedback">
              <Button size="sm" variant="outline">
                Get Detailed Feedback
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {currentUser?.aiRecommendation ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 dark:border-gray-700 rounded-xl p-4 bg-slate-50/70 dark:bg-gray-800/40">
                  <p className="text-sm text-slate-500 mb-1">Rekomendasi Utama</p>
                  <p className="font-semibold text-lg text-slate-900 dark:text-white">
                    {currentUser.aiRecommendation}
                  </p>
                </div>
                <div className="border border-slate-200 dark:border-gray-700 rounded-xl p-4 bg-slate-50/70 dark:bg-gray-800/40 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">AI Confidence</p>
                    <p className="font-semibold text-lg text-slate-900 dark:text-white">
                      {currentUser.aiConfidence}
                    </p>
                  </div>
                  <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        className="text-slate-200 dark:text-gray-700"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="text-sky-600 transition-all duration-1000 ease-out"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {confidenceValue}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <Label className="mb-2 block">
                  Skills Ditemukan (
                  {currentUser.aiSkillsCount || extractedSkills.length || 0})
                </Label>
                <div className="flex flex-wrap gap-2">
                  {extractedSkills.length > 0 ? (
                    extractedSkills.map((skill, index) => (
                      <Badge key={`${skill}-${index}`} variant="secondary">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">
                      Belum ada skill yang diekstrak.
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-6 border rounded-xl border-dashed space-y-3">
              <p className="text-slate-500 text-sm">
                Belum ada hasil analisis. Upload CV terbaru Anda untuk mendapatkan rekomendasi otomatis.
              </p>
              <Link to="/graduate/settings">
                <Button size="sm">Upload CV di Settings</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* TOP MATCHES */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 flex-wrap">
              Top Job Matches
              {aiRec && (
                <Badge className="bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30 px-2 py-0.5 text-xs font-medium normal-case">
                  ✨ AI Pick: {aiRec}
                </Badge>
              )}
            </CardTitle>
            <CardDescription>Realtime jobs from companies</CardDescription>
          </div>

          <Link to="/graduate/jobs">
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </Link>
        </CardHeader>

        <CardContent className="space-y-3">
          {topMatches.length === 0 && (
            <div className="text-center text-slate-500 py-8">
              No jobs available yet
            </div>
          )}

          {topMatches.map((job) => {
            const isApplied = appliedJobIds.has(String(job.id));
            const isAiMatch = aiRec && job.category === aiRec;

            return (
              <div
                key={job.id}
                className="p-4 border border-slate-200 dark:border-gray-700 rounded-xl hover:border-sky-300 dark:hover:border-blue-700 transition-colors bg-white dark:bg-gray-900/40"
              >
                <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/graduate/jobs?q=${encodeURIComponent(job.title)}`)
                        }
                        className="font-semibold text-slate-900 dark:text-white hover:text-sky-600 text-left"
                      >
                        {job.title || "Untitled Job"}
                      </button>
                      {isAiMatch && (
                        <Badge className="bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 text-xs">
                          AI Match
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">
                      {job.company || "Company"} • {job.location || "Remote"}
                      {Number(job.salary) > 0 &&
                        ` • Rp ${Number(job.salary).toLocaleString("id-ID")}`}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {job.skills?.slice(0, 4).map((skill, idx) => (
                        <Badge
                          key={`${skill}-${idx}`}
                          variant="outline"
                          className="text-xs"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {isApplied ? (
                    <Button
                      size="sm"
                      disabled
                      className="bg-emerald-600 text-white"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Applied
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={applyingId === job.id}
                      onClick={() => handleApply(job.id)}
                    >
                      {applyingId === job.id ? "Applying..." : "Apply"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
