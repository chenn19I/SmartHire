import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../components/ui/card";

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

import { Button } from "../../components/ui/button";

import { Badge } from "../../components/ui/badge";

import {
  Briefcase,
  MapPin,
  DollarSign,
  Pencil,
  Trash2,
  ArrowLeft,
  Users,
  Lock,
  Unlock,
} from "lucide-react";

import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useApp } from "../../context/AppContext";

export function CompanyJobs() {
  const navigate = useNavigate();

  const { state, deleteJob, updateJobStatus } = useApp();
  const [jobToDelete, setJobToDelete] = useState<any>(null);
  const [statusLoadingId, setStatusLoadingId] = useState<string | null>(null);

  const currentUser = state.currentUser;

  /* =========================
     COMPANY JOBS
  ========================= */

  const companyJobs = state.jobs.filter((job: any) => {
    if (!currentUser) {
      return false;
    }

    const recruiterMatch = Number(job.recruiterId) === Number(currentUser.id);

    const visibleStatuses = [
      "Active",
      "Screening",
      "Hiring",
      "Published",
      "Closed",
      undefined,
      null,
      "",
    ];

    const isVisible =
      visibleStatuses.includes(job.status) &&
      !(job.title || "").startsWith("[DRAFT]");

    return recruiterMatch && isVisible;
  });

  /* =========================
     GET APPLICANTS COUNT
  ========================= */

  const getApplicantsCount = (jobId: string) => {
    return state.applications.filter(
      (app: any) => String(app.job?.id) === String(jobId),
    ).length;
  };

  return (
    <div
      className="
        p-6
        space-y-6
      "
    >
      {/* =========================
         HEADER
      ========================= */}

      <div
        className="
          flex flex-col sm:flex-row
          items-start sm:items-center
          justify-between
          gap-4
        "
      >
        <div>
          <h1
            className="
              text-3xl
              font-semibold
              dark:text-white
            "
          >
            Active Jobs
          </h1>

          <p
            className="
              text-gray-600
              dark:text-gray-400
              mt-1
            "
          >
            Manage all jobs you have posted
          </p>
        </div>

        <Button variant="outline" onClick={() => navigate("/company")}>
          <ArrowLeft
            className="
              w-4 h-4 mr-2
            "
          />
          Back
        </Button>
      </div>

      {/* =========================
         EMPTY STATE
      ========================= */}

      {companyJobs.length === 0 && (
        <Card>
          <CardContent
            className="
              py-16
              text-center
            "
          >
            <Briefcase
              className="
                w-12 h-12
                mx-auto mb-4
                text-gray-400
              "
            />

            <h2
              className="
                text-xl
                font-semibold
                dark:text-white
              "
            >
              No Jobs Posted
            </h2>

            <p
              className="
                text-gray-500
                mt-2
              "
            >
              Create your first job posting
            </p>

            <Button
              className="mt-6"
              onClick={() => navigate("/company/post-job")}
            >
              Post Job
            </Button>
          </CardContent>
        </Card>
      )}

      {/* =========================
         JOB LIST
      ========================= */}

      <div
        className="
          space-y-4
        "
      >
        {companyJobs.map((job: any) => (
          <Card key={job.id}>
            <CardHeader>
              <div
                className="
                    flex items-start
                    justify-between
                    gap-4
                  "
              >
                <div className="flex-1">
                  {/* TITLE */}

                  <div
                    className="
                        flex flex-col sm:flex-row
                        sm:items-center
                        gap-2 sm:gap-3
                      "
                  >
                    <CardTitle>{job.title}</CardTitle>

                    <Badge variant="outline">{job.type}</Badge>
                    <Badge
                      className={
                        job.status === "Closed"
                          ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                      }
                    >
                      {job.status || "Published"}
                    </Badge>
                  </div>

                  {/* COMPANY */}

                  <CardDescription className="mt-2">
                    {job.company}
                  </CardDescription>

                  {/* INFO */}

                  <div
                    className="
                        flex flex-wrap
                        gap-4
                        mt-4
                        text-sm
                        text-gray-500
                      "
                  >
                    {/* LOCATION */}

                    <div
                      className="
                          flex items-center
                          gap-1
                        "
                    >
                      <MapPin
                        className="
                            w-4 h-4
                          "
                      />

                      {job.location}
                    </div>

                    {/* SALARY */}

                    <div
                      className="
                          flex items-center
                          gap-1
                        "
                    >
                      <DollarSign
                        className="
                            w-4 h-4
                          "
                      />

                      {Number(job.salary) > 0
                        ? `Rp ${Number(job.salary).toLocaleString("id-ID")}`
                        : job.salary}
                    </div>

                    {/* APPLICANTS */}

                    <div
                      className="
                          flex items-center
                          gap-1
                          text-blue-600
                          font-medium
                        "
                    >
                      <Users
                        className="
                            w-4 h-4
                          "
                      />
                      {getApplicantsCount(job.id)}
                        {" "}
                      Applicants
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {/* DESCRIPTION */}

              <p
                className="
                    text-gray-600
                    dark:text-gray-400
                    mb-4
                  "
              >
                {job.description}
              </p>

              {/* SKILLS */}

              <div
                className="
                    flex flex-wrap
                    gap-2
                    mb-6
                  "
              >
                {job.skills?.map((skill: any) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>

              {/* ACTIONS */}

              <div
                className="
                    flex flex-col
                    sm:flex-row
                    gap-3
                  "
              >
                {/* EDIT */}

                <Button
                  className="flex-1"
                  onClick={() => {
                    localStorage.setItem(
                      "editingDraft",

                      JSON.stringify(job),
                    );

                    navigate("/company/post-job");
                  }}
                >
                  <Pencil
                    className="
                        w-4 h-4 mr-2
                      "
                  />
                  Edit Job
                </Button>

                {/* VIEW APPLICANTS */}

                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => navigate(`/company/applicants?jobId=${job.id}`)}
                >
                  <Users
                    className="
                        w-4 h-4 mr-2
                      "
                  />
                  View Applicants
                </Button>

                {/* CLOSE / REOPEN */}

                <Button
                  variant="outline"
                  className="flex-1"
                  disabled={statusLoadingId === job.id}
                  onClick={async () => {
                    const nextStatus = job.status === "Closed" ? "Published" : "Closed";
                    setStatusLoadingId(job.id);
                    const res = await updateJobStatus(job.id, nextStatus);
                    setStatusLoadingId(null);
                    if (res.success) {
                      toast.success(
                        nextStatus === "Closed" ? "Job closed" : "Job reopened and published",
                      );
                    } else {
                      toast.error(res.error || "Failed to update job status");
                    }
                  }}
                >
                  {job.status === "Closed" ? (
                    <>
                      <Unlock className="w-4 h-4 mr-2" />
                      Reopen Job
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Close Job
                    </>
                  )}
                </Button>

                {/* DELETE */}

                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => setJobToDelete(job)}
                >
                  <Trash2
                    className="
                        w-4 h-4 mr-2
                      "
                  />
                  Delete Job
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog
        open={!!jobToDelete}
        onOpenChange={(open) => !open && setJobToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Job Posting?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete "{jobToDelete?.title}"?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={async () => {
                if (jobToDelete) {
                  await deleteJob(jobToDelete.id);
                  toast.success("Job deleted successfully");
                  setJobToDelete(null);
                }
              }}
            >
              Delete Job
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default CompanyJobs;
