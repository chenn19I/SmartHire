// src/app/pages/worker/MyApplications.tsx
// Halaman worker: melihat status lamaran kerja

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../components/ui/card";

import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";

import {
  Briefcase,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Building2,
  CalendarDays,
  PartyPopper,
  Hourglass,
  FileSearch,
  UserCheck,
  Send,
  RefreshCw,
} from "lucide-react";

import { Input } from "../../components/ui/input";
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
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useApp } from "../../context/AppContext";

/* =========================
   STATUS CONFIG
========================= */

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    bg: string;
    icon: React.ReactNode;
    description: string;
  }
> = {
  Applied: {
    label: "Applied",
    color: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 border-blue-200 dark:bg-blue-500/15 dark:border-blue-500/30",
    icon: <Send className="w-4 h-4 text-blue-500 dark:text-blue-400" />,
    description: "Your application has been submitted and is awaiting review.",
  },
  Screening: {
    label: "Screening",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 border-amber-200 dark:bg-amber-500/15 dark:border-amber-500/30",
    icon: <FileSearch className="w-4 h-4 text-amber-500 dark:text-amber-400" />,
    description: "The company is currently reviewing your profile and CV.",
  },
  Interview: {
    label: "Interview",
    color: "text-purple-700 dark:text-purple-300",
    bg: "bg-purple-50 border-purple-200 dark:bg-purple-500/15 dark:border-purple-500/30",
    icon: <CalendarDays className="w-4 h-4 text-purple-500 dark:text-purple-400" />,
    description: "Congratulations! You've been invited for an interview.",
  },
  Offered: {
    label: "Offered",
    color: "text-orange-700 dark:text-orange-300",
    bg: "bg-orange-50 border-orange-200 dark:bg-orange-500/15 dark:border-orange-500/30",
    icon: <Hourglass className="w-4 h-4 text-orange-500 dark:text-orange-400" />,
    description: "An offer has been made. Please respond to the company.",
  },
  Hired: {
    label: "Hired",
    color: "text-green-700 dark:text-emerald-300",
    bg: "bg-green-50 border-green-200 dark:bg-emerald-500/15 dark:border-emerald-500/30",
    icon: <PartyPopper className="w-4 h-4 text-green-500 dark:text-emerald-400" />,
    description: "You have been hired! Congratulations on your new job.",
  },
  Rejected: {
    label: "Rejected",
    color: "text-red-700 dark:text-red-300",
    bg: "bg-red-50 border-red-200 dark:bg-red-500/15 dark:border-red-500/30",
    icon: <XCircle className="w-4 h-4 text-red-400" />,
    description: "Unfortunately your application was not successful this time.",
  },
  Withdrawn: {
    label: "Withdrawn",
    color: "text-gray-600 dark:text-slate-300",
    bg: "bg-gray-50 border-gray-200 dark:bg-slate-700/50 dark:border-slate-600",
    icon: <XCircle className="w-4 h-4 text-gray-400 dark:text-slate-400" />,
    description: "You have withdrawn this application.",
  },
};

/* =========================
   PIPELINE STEPS
========================= */

const PIPELINE = ["Applied", "Screening", "Interview", "Offered", "Hired"];

function ApplicationPipeline({ status }: { status: string }) {
  if (status === "Rejected" || status === "Withdrawn") return null;

  const currentIndex = PIPELINE.indexOf(status);

  return (
    <div className="flex items-center gap-0 mt-3 mb-1">
      {PIPELINE.map((step, idx) => {
        const done = idx < currentIndex;
        const active = idx === currentIndex;

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                  ${active ? "border-blue-500 bg-blue-500 text-white scale-110" : ""}
                  ${done ? "border-green-500 bg-green-500 text-white" : ""}
                  ${!done && !active ? "border-gray-300 bg-white text-gray-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400" : ""}
                `}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-[10px] font-medium whitespace-nowrap
                  ${active ? "text-blue-600 dark:text-blue-400" : done ? "text-green-600 dark:text-emerald-400" : "text-gray-400 dark:text-slate-500"}
                `}
              >
                {step}
              </span>
            </div>
            {idx < PIPELINE.length - 1 && (
              <div
                className={`h-0.5 flex-1 mx-1 mb-4 rounded
                  ${idx < currentIndex ? "bg-green-400 dark:bg-emerald-500" : "bg-gray-200 dark:bg-slate-700"}
                `}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* =========================
   HIRED DETAIL CARD
========================= */

function HiredDetailCard({ app }: { app: any }) {
  const job = app.job;
  return (
    <div className="mt-3 p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 dark:from-emerald-950/60 dark:to-green-950/50 dark:border-emerald-700/60">
      <div className="flex items-center gap-2 mb-3">
        <PartyPopper className="w-5 h-5 text-green-600 dark:text-emerald-400" />
        <span className="font-semibold text-green-700 dark:text-emerald-300">
          You're hired! Here's your job info:
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
        <div className="flex items-center gap-2 text-gray-700 dark:text-slate-200">
          <Briefcase className="w-4 h-4 text-green-500 shrink-0" />
          <span className="font-medium">Position:</span>
          <span>{job?.job_title || "—"}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-700 dark:text-slate-200">
          <Building2 className="w-4 h-4 text-green-500 shrink-0" />
          <span className="font-medium">Company:</span>
          {/* FIX: pakai job?.company, sudah di-map dari AppContext */}
          <span>{job?.company || "—"}</span>
        </div>
        {job?.location && (
          <div className="flex items-center gap-2 text-gray-700 dark:text-slate-200">
            <MapPin className="w-4 h-4 text-green-500 shrink-0" />
            <span className="font-medium">Location:</span>
            <span>{job.location}</span>
          </div>
        )}
        {(app.appliedAt || app.applied_at) && (
          <div className="flex items-center gap-2 text-gray-700 dark:text-slate-200">
            <CalendarDays className="w-4 h-4 text-green-500 shrink-0" />
            <span className="font-medium">Applied:</span>
            <span>
              {new Date(app.appliedAt || app.applied_at).toLocaleDateString(
                "id-ID",
              )}
            </span>
          </div>
        )}
        {app.matchScore > 0 && (
          <div className="flex items-center gap-2 text-gray-700 dark:text-slate-200">
            <UserCheck className="w-4 h-4 text-green-500 shrink-0" />
            <span className="font-medium">Match Score:</span>
            <span className="text-green-600 font-semibold">
              {app.matchScore}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================
   FORMAT DATE HELPER
========================= */

function formatDate(dateStr?: string): string | null {
  if (!dateStr) return null;
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/* =========================
   BORDER COLOR HELPER
========================= */

function borderColor(status: string): string {
  switch (status) {
    case "Hired":
      return "border-l-green-500";
    case "Rejected":
      return "border-l-red-400";
    case "Interview":
      return "border-l-purple-500";
    case "Screening":
      return "border-l-yellow-400";
    case "Offered":
      return "border-l-orange-400";
    default:
      return "border-l-blue-400";
  }
}

/* =========================
   MAIN PAGE
========================= */

export function MyApplications() {
  const { state, fetchWorkerApplications, withdrawApplication } = useApp();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [withdrawTargetId, setWithdrawTargetId] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

  // Silent background refresh only if stale, avoiding blocking route transitions
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      if (applications.length === 0) setRefreshing(true);
      await fetchWorkerApplications(false);
      if (active) setRefreshing(false);
    };
    refresh();
    return () => {
      active = false;
    };
  }, []);

  const applications = state.applications;
  const showLoadingPlaceholder = refreshing && applications.length === 0;

  /* FILTER */
  const filtered = applications.filter((app) => {
    const jobTitle = app.job?.job_title?.toLowerCase() || "";
    const company = app.job?.company?.toLowerCase() || "";
    const q = search.toLowerCase();

    const matchSearch = !search || jobTitle.includes(q) || company.includes(q);
    const matchStatus = filterStatus === "all" || app.status === filterStatus;

    return matchSearch && matchStatus;
  });

  /* STATS */
  const stats = {
    total: applications.length,
    active: applications.filter((a) =>
      ["Applied", "Screening", "Interview", "Offered"].includes(a.status),
    ).length,
    hired: applications.filter((a) => a.status === "Hired").length,
    rejected: applications.filter((a) => a.status === "Rejected").length,
  };

  const STATUS_FILTERS = [
    { value: "all", label: "All" },
    { value: "Applied", label: "Applied" },
    { value: "Screening", label: "Screening" },
    { value: "Interview", label: "Interview" },
    { value: "Offered", label: "Offered" },
    { value: "Hired", label: "Hired" },
    { value: "Rejected", label: "Rejected" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold dark:text-white">
            My Applications
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track the status of all your job applications
          </p>
        </div>
        <button
          onClick={async () => {
            setRefreshing(true);
            await fetchWorkerApplications(true);
            setRefreshing(false);
          }}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Applied",
            value: stats.total,
            color: "text-gray-700 dark:text-gray-200",
          },
          { label: "In Progress", value: stats.active, color: "text-blue-600 dark:text-sky-400" },
          { label: "Hired", value: stats.hired, color: "text-green-600 dark:text-emerald-400" },
          { label: "Rejected", value: stats.rejected, color: "text-red-500 dark:text-red-400" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-sm text-gray-500 dark:text-slate-400">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* SEARCH + FILTER */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by job title or company..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilterStatus(f.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all
                ${
                  filterStatus === f.value
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-sky-500"
                }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* LOADING */}
      {showLoadingPlaceholder && (
        <div className="text-center py-8 text-gray-400 text-sm">
          Loading applications...
        </div>
      )}

      {/* EMPTY */}
      {!showLoadingPlaceholder && filtered.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <h2 className="text-lg font-semibold dark:text-white">
              No applications found
            </h2>
            <p className="text-gray-500 mt-1 text-sm">
              {applications.length === 0
                ? "Start applying to jobs to track them here."
                : "Try changing the filter or search term."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* APPLICATION LIST */}
      {!showLoadingPlaceholder && (
        <div className="space-y-4">
          {filtered.map((app) => {
            const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG["Applied"];
            const job = app.job;
            // FIX: gunakan applied_at atau appliedAt (keduanya di-map dari AppContext)
            const appliedDate =
              formatDate(app.appliedAt) || formatDate(app.applied_at);
            // FIX: ambil company dari job.company yang sudah di-extract di AppContext
            const companyName = job?.company || "Unknown Company";
            // Inisial avatar dari nama company atau job title
            const avatarInitial = (companyName !== "Unknown Company"
              ? companyName
              : job?.job_title || "?"
            )
              .charAt(0)
              .toUpperCase();

            return (
              <Card
                key={app.id}
                className={`border-l-4 transition-shadow hover:shadow-md ${borderColor(app.status)}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-col sm:flex-row items-start sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* COMPANY AVATAR */}
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                        {avatarInitial}
                      </div>
                      <div>
                        <CardTitle className="text-base leading-tight">
                          {job?.job_title || "Unknown Position"}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3 h-3" />
                          {/* FIX: tampilkan companyName hasil extract */}
                          {companyName}
                        </CardDescription>
                        {job?.location && (
                          <CardDescription className="flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {job.location}
                          </CardDescription>
                        )}
                      </div>
                    </div>

                    {/* STATUS BADGE */}
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${cfg.bg} ${cfg.color}`}
                    >
                      {cfg.icon}
                      {cfg.label}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-0">
                  {/* STATUS DESCRIPTION */}
                  <p className={`text-sm ${cfg.color} flex items-center gap-2`}>
                    <span>{cfg.description}</span>
                  </p>

                  {/* PIPELINE PROGRESS */}
                  {app.status !== "Rejected" && app.status !== "Withdrawn" && (
                    <ApplicationPipeline status={app.status} />
                  )}

                  {/* INTERVIEW SCHEDULE */}
                  {app.status === "Interview" && app.interviewDate && (
                    <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 text-sm text-purple-800 dark:text-purple-200 flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 shrink-0" />
                      <span>
                        <strong>Interview Scheduled:</strong> {app.interviewDate}
                        {app.interviewTime ? ` at ${app.interviewTime}` : ""}
                      </span>
                    </div>
                  )}

                  {/* HIRED DETAIL */}
                  {app.status === "Hired" && <HiredDetailCard app={app} />}

                  {/* FOOTER ROW */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      {appliedDate && (
                        <span className="flex items-center gap-1.5 text-gray-400">
                          <Clock className="w-3 h-3" />
                          Applied on {appliedDate}
                        </span>
                      )}
                      {job?.type && (
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                          {job.type}
                        </span>
                      )}
                      {job?.salary && Number(job.salary) > 0 && (
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                          Rp {Number(job.salary).toLocaleString("id-ID")} / bulan
                        </span>
                      )}
                    </div>

                    {["Applied", "Screening", "Interview", "Offered"].includes(app.status) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/15"
                        onClick={() => setWithdrawTargetId(app.id)}
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1.5" />
                        Withdraw
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AlertDialog
        open={!!withdrawTargetId}
        onOpenChange={(open) => !open && setWithdrawTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to withdraw this application? You can apply again later if the job is still open.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={withdrawing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              disabled={withdrawing}
              onClick={async (e) => {
                e.preventDefault();
                if (!withdrawTargetId) return;
                setWithdrawing(true);
                const res = await withdrawApplication(withdrawTargetId);
                setWithdrawing(false);
                setWithdrawTargetId(null);
                if (res.success) toast.success("Application withdrawn");
                else toast.error(res.error || "Failed to withdraw");
              }}
            >
              {withdrawing ? "Withdrawing..." : "Yes, Withdraw"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default MyApplications;