import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

import { Button } from "../../components/ui/button";

import { Badge } from "../../components/ui/badge";

import {
  Users,
  ArrowLeft,
  Trash2,
  Eye,
  Briefcase,
  Search,
  CheckCircle2,
  MapPin,
  FileText,
  User,
  Calendar,
  Send,
  X,
} from "lucide-react";

import { useNavigate, useSearchParams } from "react-router";

import { useEffect, useState } from "react";

import { toast } from "sonner";

import { Input } from "../../components/ui/input";

import { CandidateProfileModal } from "../../components/CandidateProfileModal";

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

import { useApp } from "../../context/AppContext";
import { getStorageUrl } from "../../../lib/api";

/* =========================
   STATUS BADGE COLOR
========================= */

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Applied: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    Screening: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    Interview: "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
    Offered: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
    Hired: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    Rejected: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    Withdrawn: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
  };
  return (
    <Badge className={colors[status] || "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300"}>
      {status}
    </Badge>
  );
}

export function ApplicantsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, updateApplicationStatus } = useApp();

  /* =========================
     SEARCH + FILTER
  ========================= */

  const jobIdParam = searchParams.get("jobId") || "";
  const qParam = searchParams.get("q") || "";

  const [searchTerm, setSearchTerm] = useState(qParam);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [appToReject, setAppToReject] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    setSearchTerm(qParam);
  }, [qParam]);

  /* =========================
     APPLICANTS — ambil semua kecuali Rejected
  ========================= */

  const applicants = state.applications.filter(
    (app: any) => app.status !== "Rejected",
  );

  const filteredJob = jobIdParam
    ? state.jobs.find((j: any) => String(j.id) === String(jobIdParam))
    : null;

  /* =========================
     FILTER
  ========================= */

  const filteredApplicants = applicants.filter((app: any) => {
    const worker = app.workerProfile;
    const job = app.job;

    const matchesJob =
      !jobIdParam || String(job?.id ?? app.jobId) === String(jobIdParam);

    const matchesSearch =
      !searchTerm ||
      worker?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worker?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job?.job_title?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || app.status === filterStatus;

    return matchesJob && matchesSearch && matchesStatus;
  });

  /* =========================
     STATS
  ========================= */

  const stats = {
    total: applicants.length,
    applied: applicants.filter((a: any) => a.status === "Applied").length,
    screening: applicants.filter((a: any) => a.status === "Screening").length,
    hired: applicants.filter((a: any) => a.status === "Hired").length,
  };

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold dark:text-white">
            Total Applicants
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage all applicants who applied to your jobs
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate("/company")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* MINI STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total, color: "text-gray-700 dark:text-gray-200", onClick: () => setFilterStatus("all") },
          { label: "Applied", value: stats.applied, color: "text-blue-600", onClick: () => setFilterStatus("Applied") },
          { label: "Screening", value: stats.screening, color: "text-yellow-600", onClick: () => setFilterStatus("Screening") },
          { label: "Hired", value: stats.hired, color: "text-green-600", onClick: () => setFilterStatus("Hired") },
        ].map((s) => (
          <Card
            key={s.label}
            className={`cursor-pointer hover:shadow-md transition-all ${filterStatus === (s.label === "Total" ? "all" : s.label) ? "ring-2 ring-blue-400" : ""}`}
            onClick={s.onClick}
          >
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* JOB FILTER BANNER */}
      {jobIdParam && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-sm">
          <span className="text-blue-800 dark:text-blue-200">
            Filtering applicants for:{" "}
            <strong>{filteredJob?.title || `Job #${jobIdParam}`}</strong>
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.delete("jobId");
              setSearchParams(next);
            }}
          >
            <X className="w-4 h-4 mr-1" />
            Clear Job Filter
          </Button>
        </div>
      )}

      {/* SEARCH */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search applicant or position..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* EMPTY */}
      {filteredApplicants.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold dark:text-white">
              No Applicants Yet
            </h2>
            <p className="text-gray-500 mt-2">
              Applicants will appear here when workers apply
            </p>
          </CardContent>
        </Card>
      )}

      {/* LIST */}
      <div className="space-y-4">
        {filteredApplicants.map((app: any) => {
          const worker = app.workerProfile;
          const job = app.job;

          // Nama: prioritas full_name → username → "Unknown Worker"
          const displayName =
            worker?.full_name ||
            worker?.username ||
            "Unknown Worker";

          // Inisial avatar
          const initial = displayName.charAt(0).toUpperCase();

          return (
            <Card key={app.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row items-start sm:justify-between gap-4">
                  {/* USER */}
                  <div className="flex items-center gap-4">
                    {/* AVATAR */}
                    {worker?.profile_photo ? (
                      <img
                        src={getStorageUrl(worker.profile_photo) || ""}
                        alt={displayName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-lg">
                        {initial}
                      </div>
                    )}

                    {/* INFO */}
                    <div>
                      <CardTitle className="text-base">{displayName}</CardTitle>
                      <CardDescription className="mt-0.5 flex items-center gap-1">
                        {(worker?.city || worker?.country) && (
                          <>
                            <MapPin className="w-3 h-3" />
                            {[worker?.city, worker?.country]
                              .filter(Boolean)
                              .join(", ")}
                          </>
                        )}
                      </CardDescription>
                    </div>
                  </div>

                  {/* STATUS BADGE */}
                  <StatusBadge status={app.status} />
                </div>
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                {/* APPLIED FOR */}
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Briefcase className="w-4 h-4 shrink-0" />
                  Applied for:
                  <span className="font-medium dark:text-white">
                    {job?.job_title || "Unknown Position"}
                  </span>
                </div>

                {/* CV */}
                {worker?.cv && (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium dark:text-white">
                          CV Uploaded
                        </p>
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">
                          {worker.cv}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        window.open(getStorageUrl(worker.cv) || "", "_blank")
                      }
                    >
                      View CV
                    </Button>
                  </div>
                )}

                {/* ACTIONS */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedApp(app)}
                  >
                    <User className="w-4 h-4 mr-2" />
                    View Profile
                  </Button>

                  {/* SCREENING — hanya tampil jika status Applied */}
                  {app.status === "Applied" && (
                    <Button
                      className="bg-amber-600 text-white hover:bg-amber-700"
                      onClick={async () => {
                        await updateApplicationStatus(app.id, "Screening");
                        toast.success(`${displayName} moved to Screening`);
                      }}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Move to Screening
                    </Button>
                  )}

                  {app.status === "Screening" && (
                    <Button
                      className="bg-purple-600 text-white hover:bg-purple-700"
                      onClick={async () => {
                        await updateApplicationStatus(app.id, "Interview");
                        toast.success(`${displayName} moved to Interview`);
                      }}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Move to Interview
                    </Button>
                  )}

                  {app.status === "Interview" && (
                    <Button
                      className="bg-blue-600 text-white hover:bg-blue-700"
                      onClick={async () => {
                        await updateApplicationStatus(app.id, "Offered");
                        toast.success(`Offer sent to ${displayName}`);
                      }}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Send Offer
                    </Button>
                  )}

                  {/* HIRE — tampil jika belum Hired */}
                  {app.status !== "Hired" && (
                    <Button
                      className="bg-green-600 text-white hover:bg-green-700"
                      onClick={async () => {
                        await updateApplicationStatus(app.id, "Hired");
                        toast.success(`${displayName} hired!`);
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Hire Candidate
                    </Button>
                  )}

                  {/* REJECT */}
                  {app.status !== "Hired" && (
                    <Button
                      variant="destructive"
                      onClick={() =>
                        setAppToReject({ id: app.id, name: displayName })
                      }
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <CandidateProfileModal
        candidate={selectedApp?.workerProfile || null}
        jobTitle={selectedApp?.job?.job_title}
        matchScore={selectedApp?.matchScore}
        status={selectedApp?.status}
        onClose={() => setSelectedApp(null)}
      />

      <AlertDialog
        open={!!appToReject}
        onOpenChange={(open) => !open && setAppToReject(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Applicant?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reject {appToReject?.name}? They will be
              notified of this status change.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={async () => {
                if (appToReject) {
                  await updateApplicationStatus(appToReject.id, "Rejected");
                  toast.success(`${appToReject.name} rejected`);
                  setAppToReject(null);
                }
              }}
            >
              Reject Candidate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default ApplicantsPage;