import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { CandidateProfileModal } from "../../components/CandidateProfileModal";
import {
  Clock,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Briefcase,
  MapPin,
  FileText,
  User,
  Calendar,
  Send,
} from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useApp } from "../../context/AppContext";
import { getStorageUrl } from "../../../lib/api";

export function ScreeningPage() {
  const navigate = useNavigate();
  const { state, updateApplicationStatus } = useApp();
  const [selectedApp, setSelectedApp] = useState<any>(null);

  const currentUser = state.currentUser;

  const companyJobs = state.jobs.filter(
    (job) => Number(job.recruiterId) === Number(currentUser?.id),
  );

  const screeningApplicants = state.applications.filter(
    (app) => app.status === "Screening",
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold dark:text-white">
            Screening Candidates
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Review candidates currently in screening stage
          </p>
        </div>

        <Button variant="outline" onClick={() => navigate("/company")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {screeningApplicants.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold dark:text-white">
              No Candidates in Screening
            </h2>
            <p className="text-gray-500 mt-2">
              Candidates moved to screening will appear here
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {screeningApplicants.map((app) => {
          const worker = app.workerProfile;
          const job =
            app.job || companyJobs.find((j) => j.id === app.jobId) || null;
          const displayName =
            worker?.full_name || worker?.username || "Candidate";
          const initial = displayName.charAt(0).toUpperCase();
          const avatarUrl = getStorageUrl(worker?.profile_photo);
          const cvUrl = getStorageUrl(worker?.cv);

          return (
            <Card key={app.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={displayName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-white font-semibold text-lg">
                        {initial}
                      </div>
                    )}

                    <div>
                      <CardTitle>{displayName}</CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-1">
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

                  <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    Screening
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Briefcase className="w-4 h-4" />
                  Position:{" "}
                  <span className="font-medium dark:text-white">
                    {job?.job_title || (job as any)?.title || "Unknown Position"}
                  </span>
                </div>

                {app.matchScore > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Match Score:</span>
                    <Badge variant="outline">{app.matchScore}%</Badge>
                  </div>
                )}

                {(worker?.skills?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {worker?.skills?.slice(0, 6).map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}

                {cvUrl && (
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(cvUrl, "_blank")}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      View CV
                    </Button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedApp(app)}
                  >
                    <User className="w-4 h-4 mr-2" />
                    View Profile
                  </Button>

                  <Button
                    className="bg-purple-600 text-white hover:bg-purple-700"
                    onClick={async () => {
                      await updateApplicationStatus(app.id, "Interview");
                      toast.success("Candidate moved to Interview stage");
                    }}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Move to Interview
                  </Button>

                  <Button
                    className="bg-green-600 text-white hover:bg-green-700"
                    onClick={async () => {
                      await updateApplicationStatus(app.id, "Hired");
                      toast.success("Candidate hired!");
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Hire Candidate
                  </Button>

                  <Button
                    variant="secondary"
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    onClick={async () => {
                      await updateApplicationStatus(app.id, "Offered");
                      toast.success("Offer sent to candidate");
                    }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send Offer
                  </Button>

                  <Button
                    variant="destructive"
                    onClick={async () => {
                      await updateApplicationStatus(app.id, "Rejected");
                      toast.success("Candidate rejected");
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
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
    </div>
  );
}

export default ScreeningPage;
