// src/app/pages/graduate/JobRecommendations.tsx

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import {
  Search,
  MapPin,
  Briefcase,
  DollarSign,
  Heart,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookmarkCheck,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { toast } from "sonner";

function formatSalary(salary?: string): string {
  const num = Number(salary);
  if (!salary || isNaN(num) || num <= 0) return "Negotiable";
  return `Rp ${new Intl.NumberFormat("id-ID").format(num)}`;
}

export function JobRecommendations() {
  const { state, applyForJob, withdrawApplication } = useApp();
  const [searchParams] = useSearchParams();

  const savedStorageKey = `smarthire_saved_jobs_${state.currentUser?.id || "guest"}`;

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("q") || "");
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [filterType, setFilterType] = useState<string>("all");
  const [onlyAiMatch, setOnlyAiMatch] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [savedJobs, setSavedJobs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(savedStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [appliedMap, setAppliedMap] = useState<Record<string, string>>({});
  const [loadingJobId, setLoadingJobId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<{
    jobId: string;
    appId: string;
  } | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearchTerm(q);
  }, [searchParams]);

  useEffect(() => {
    try {
      localStorage.setItem(savedStorageKey, JSON.stringify(savedJobs));
    } catch {
      // ignore storage quota errors
    }
  }, [savedJobs, savedStorageKey]);

  useEffect(() => {
    const map: Record<string, string> = {};
    (state.applications || []).forEach((app) => {
      const jobId = String(app.jobId || app.job?.id || "");
      if (jobId) map[jobId] = String(app.id);
    });
    setAppliedMap(map);
  }, [state.applications]);

  const aiRec = state.currentUser?.aiRecommendation;
  const userSkillSet = useMemo(
    () =>
      new Set((state.currentUser?.skills || []).map((s) => s.toLowerCase().trim())),
    [state.currentUser?.skills],
  );

  const computeJobMatchPct = (jobSkills: string[], category?: string) => {
    if (!jobSkills || jobSkills.length === 0) return aiRec && category === aiRec ? 85 : 0;
    const matched = jobSkills.filter((s) =>
      userSkillSet.has(s.toLowerCase().trim()),
    ).length;
    let pct = Math.round((matched / jobSkills.length) * 85);
    if (aiRec && category === aiRec) pct += 15;
    return Math.min(99, pct);
  };

  const publishedJobs = useMemo(
    () =>
      (state.jobs || []).filter(
        (job) =>
          job.status !== "Draft" &&
          job.status !== "Closed" &&
          !(job.title || "").startsWith("[DRAFT]"),
      ),
    [state.jobs],
  );

  const filteredJobs = useMemo(
    () =>
      publishedJobs
        .filter((job) => {
          const q = searchTerm.toLowerCase();
          const matchesSearch =
            !q ||
            (job.title || "").toLowerCase().includes(q) ||
            (job.company || "").toLowerCase().includes(q) ||
            (job.category || "").toLowerCase().includes(q) ||
            (job.skills || []).some((s) => s.toLowerCase().includes(q));
          const matchesType = filterType === "all" || job.type === filterType;
          const matchesCategory = !onlyAiMatch || !aiRec || job.category === aiRec;
          const matchesSaved = !onlySaved || savedJobs.includes(job.id);

          return matchesSearch && matchesType && matchesCategory && matchesSaved;
        })
        .sort((a, b) => {
          const scoreA = computeJobMatchPct(a.skills, a.category);
          const scoreB = computeJobMatchPct(b.skills, b.category);
          return scoreB - scoreA;
        }),
    [publishedJobs, searchTerm, filterType, onlyAiMatch, onlySaved, savedJobs, aiRec, userSkillSet],
  );

  useEffect(() => {
    if (filteredJobs.length > 0 && (!selectedJob || !filteredJobs.some((j) => j.id === selectedJob.id))) {
      setSelectedJob(filteredJobs[0]);
    }
  }, [filteredJobs]);

  const handleSaveJob = (jobId: string) => {
    setSavedJobs((prev) => {
      const next = prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [...prev, jobId];
      return next;
    });
  };

  const handleApplyJob = async (jobId: string) => {
    if (appliedMap[String(jobId)]) {
      toast.info("You already applied to this job");
      return;
    }

    setLoadingJobId(jobId);
    const result = await applyForJob(jobId);
    setLoadingJobId(null);

    if (result.success) {
      const appId = String(result.data?.id || "");
      if (appId) {
        setAppliedMap((prev) => ({ ...prev, [String(jobId)]: appId }));
      }
      toast.success("Application submitted successfully!");
    } else {
      toast.error(result.error || "Failed to apply");
    }
  };

  const handleCancelApplication = async () => {
    if (!cancelTarget) return;
    const { jobId, appId } = cancelTarget;
    setIsCancelling(true);

    const res = await withdrawApplication(appId);
    if (res.success) {
      setAppliedMap((prev) => {
        const next = { ...prev };
        delete next[String(jobId)];
        return next;
      });
      toast.success("Application cancelled successfully");
    } else {
      toast.error(res.error || "Failed to cancel application");
    }

    setIsCancelling(false);
    setCancelTarget(null);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Job Recommendations
          </h1>
          <p className="text-slate-600 dark:text-gray-400 mt-1">
            Find jobs posted by companies matched to your profile
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {aiRec && (
            <Button
              type="button"
              variant={onlyAiMatch ? "default" : "outline"}
              size="sm"
              onClick={() => setOnlyAiMatch((v) => !v)}
              className="gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {onlyAiMatch ? `AI Pick: ${aiRec} (On)` : `AI Pick: ${aiRec}`}
            </Button>
          )}
          <Button
            type="button"
            variant={onlySaved ? "default" : "outline"}
            size="sm"
            onClick={() => setOnlySaved((v) => !v)}
            className="gap-1.5"
          >
            <BookmarkCheck className="w-4 h-4" />
            Saved ({savedJobs.length})
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search jobs, companies, categories, or skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Job Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Full-time">Full-time</SelectItem>
            <SelectItem value="Part-time">Part-time</SelectItem>
            <SelectItem value="Kontrak">Kontrak</SelectItem>
            <SelectItem value="Freelance">Freelance</SelectItem>
            <SelectItem value="Internship">Internship</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {filteredJobs.length === 0 && (
            <Card>
              <CardContent className="text-center text-slate-500 py-12">
                No jobs found matching your filters.
              </CardContent>
            </Card>
          )}

          {filteredJobs.map((job) => {
            const isApplied = !!appliedMap[String(job.id)];
            const isApplying = loadingJobId === job.id;
            const isAiMatch = aiRec && job.category === aiRec;
            const matchPct = computeJobMatchPct(job.skills, job.category);

            return (
              <Card
                key={job.id}
                className={`
                  cursor-pointer transition-all hover:shadow-md
                  ${selectedJob?.id === job.id ? "ring-2 ring-sky-500" : ""}
                  ${isApplied ? "border-emerald-400 dark:border-green-600" : ""}
                `}
                onClick={() => setSelectedJob(job)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                          {job.title || "Untitled Job"}
                        </h3>
                        {matchPct > 0 && (
                          <Badge className="bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30 text-xs">
                            {matchPct}% Match
                          </Badge>
                        )}
                        {isAiMatch && (
                          <Badge className="bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30 text-xs">
                            AI Pick
                          </Badge>
                        )}
                        {isApplied && (
                          <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 flex items-center gap-1 px-2 py-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            Applied
                          </Badge>
                        )}
                      </div>

                      <p className="text-slate-600 dark:text-gray-400 mt-0.5">
                        {job.company || "Company"}
                      </p>

                      <div className="flex gap-2 mt-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          {job.type}
                        </Badge>
                        {job.category && (
                          <Badge variant="secondary" className="text-xs">
                            {job.category}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveJob(job.id);
                      }}
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          savedJobs.includes(job.id)
                            ? "fill-red-500 text-red-500"
                            : "text-slate-400"
                        }`}
                      />
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-3 text-sm text-slate-600 dark:text-gray-400 mb-3">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {job.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {job.experienceLevel || job.type}
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {formatSalary(job.salary)}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {job.skills?.slice(0, 5).map((skill, idx) => (
                      <Badge
                        key={`${skill}-${idx}`}
                        variant="outline"
                        className="text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {isApplied ? (
                      <>
                        <Button
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 cursor-default"
                          size="sm"
                          disabled
                          onClick={(e) => e.stopPropagation()}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Applied
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/15"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCancelTarget({
                              jobId: String(job.id),
                              appId: appliedMap[String(job.id)],
                            });
                          }}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          className="flex-1"
                          size="sm"
                          disabled={isApplying}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApplyJob(job.id);
                          }}
                        >
                          {isApplying ? "Applying..." : "Apply Now"}
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedJob(job);
                          }}
                        >
                          Details
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-6 h-fit">
          {selectedJob ? (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <CardTitle className="text-2xl">{selectedJob.title}</CardTitle>
                    <p className="text-slate-600 dark:text-gray-400 mt-1">
                      {selectedJob.company}
                    </p>
                  </div>

                  {appliedMap[String(selectedJob.id)] && (
                    <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      Applied
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-slate-600 dark:text-gray-400 mt-3">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {selectedJob.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    {selectedJob.type}
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    {formatSalary(selectedJob.salary)}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-2 text-slate-900 dark:text-white">
                    Description
                  </h4>
                  <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed whitespace-pre-line">
                    {selectedJob.description}
                  </p>
                </div>

                {selectedJob.requirements?.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-slate-900 dark:text-white">
                      Requirements
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 dark:text-gray-400">
                      {selectedJob.requirements.map((req: string, idx: number) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedJob.skills?.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-slate-900 dark:text-white">
                      Required Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.skills.map((skill: string, idx: number) => {
                        const has = userSkillSet.has(skill.toLowerCase().trim());
                        return (
                          <Badge
                            key={`${skill}-${idx}`}
                            variant="secondary"
                            className={
                              has
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30"
                                : ""
                            }
                          >
                            {has ? `✓ ${skill}` : skill}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}

                {appliedMap[String(selectedJob.id)] ? (
                  <div className="space-y-2">
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700 cursor-default"
                      disabled
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Already Applied
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full border-red-300 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/15"
                      onClick={() =>
                        setCancelTarget({
                          jobId: String(selectedJob.id),
                          appId: appliedMap[String(selectedJob.id)],
                        })
                      }
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancel Application
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    disabled={loadingJobId === selectedJob.id}
                    onClick={() => handleApplyJob(selectedJob.id)}
                  >
                    {loadingJobId === selectedJob.id ? "Applying..." : "Apply Now"}
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Briefcase className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-600 dark:text-gray-400">
                  Select a job to view details
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <AlertDialog
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this application? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>
              Keep Application
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={(e) => {
                e.preventDefault();
                handleCancelApplication();
              }}
              disabled={isCancelling}
            >
              {isCancelling ? "Cancelling..." : "Yes, Cancel It"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
