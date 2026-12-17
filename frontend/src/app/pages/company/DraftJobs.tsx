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
  FileText,
  MapPin,
  DollarSign,
  ArrowLeft,
  Pencil,
  Trash2,
  Send,
  Loader2,
} from "lucide-react";

import { useNavigate } from "react-router";
import { toast } from "sonner";

import { useApp } from "../../context/AppContext";

export function DraftJobs() {
  const navigate = useNavigate();

  const { state, deleteJob, updateJobStatus } = useApp();
  const [jobToDelete, setJobToDelete] = useState<any>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const currentUser = state.currentUser;

  /* =========================
     GET DRAFT JOBS
  ========================= */

  const draftJobs = state.jobs.filter(
    (job) =>
      Number(job.recruiterId) === Number(currentUser?.id) &&
      (job.status === "Draft" || job.title.startsWith("[DRAFT]")),
  );

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold dark:text-white">Draft Jobs</h1>

          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Continue editing your saved drafts
          </p>
        </div>

        {/* BACK BUTTON */}
        <Button variant="outline" onClick={() => navigate("/company/post-job")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* EMPTY STATE */}
      {draftJobs.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />

            <h2 className="text-xl font-semibold dark:text-white">
              No Draft Jobs
            </h2>

            <p className="text-gray-500 mt-2">
              Save a draft job to see it here
            </p>

            <Button
              className="mt-6"
              onClick={() => navigate("/company/post-job")}
            >
              Create Job
            </Button>
          </CardContent>
        </Card>
      )}

      {/* DRAFT LIST */}
      <div className="space-y-4">
        {draftJobs.map((job) => (
          <Card key={job.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* TITLE */}
                  <div className="flex items-center gap-3">
                    <CardTitle>{job.title.replace("[DRAFT] ", "")}</CardTitle>

                    <Badge variant="secondary">Draft</Badge>
                  </div>

                  {/* DESCRIPTION */}
                  <CardDescription className="mt-2">
                    Draft job posting
                  </CardDescription>

                  {/* INFO */}
                  <div
                    className="
                    flex flex-wrap gap-4
                    mt-4
                    text-sm text-gray-500
                  "
                  >
                    {/* LOCATION */}
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />

                      {job.location}
                    </div>

                    {/* SALARY */}
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />

                      {Number(job.salary) > 0
                        ? `Rp ${Number(job.salary).toLocaleString("id-ID")}`
                        : job.salary}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {/* DESCRIPTION */}
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {job.description}
              </p>

              {/* SKILLS */}
              <div className="flex flex-wrap gap-2 mb-6">
                {job.skills?.map((skill) => (
                  <Badge key={skill} variant="outline">
                    {skill}
                  </Badge>
                ))}
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col sm:flex-row gap-3">
                {/* PUBLISH */}
                <Button
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={publishingId === job.id}
                  onClick={async () => {
                    setPublishingId(job.id);
                    const res = await updateJobStatus(job.id, "Published");
                    setPublishingId(null);
                    if (res.success) {
                      toast.success("Job published successfully!");
                      navigate("/company/jobs");
                    } else {
                      toast.error(res.error || "Failed to publish job");
                    }
                  }}
                >
                  {publishingId === job.id ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Publish Now
                </Button>

                {/* EDIT */}
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    localStorage.setItem("editingDraft", JSON.stringify(job));

                    navigate("/company/post-job");
                  }}
                >
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit Draft
                </Button>

                {/* DELETE */}
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => setJobToDelete(job)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Draft
                </Button>

                {/* BACK */}
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => navigate("/company")}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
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
            <AlertDialogTitle>Delete Draft Job?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete draft "{jobToDelete?.title?.replace("[DRAFT] ", "")}"?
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
                  toast.success("Draft deleted");
                  setJobToDelete(null);
                }
              }}
            >
              Delete Draft
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default DraftJobs;
