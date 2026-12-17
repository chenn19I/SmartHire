import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../components/ui/card";

import { Button } from "../../components/ui/button";

import { Badge } from "../../components/ui/badge";
import { CandidateProfileModal } from "../../components/CandidateProfileModal";

import {
  UserCheck,
  ArrowLeft,
  Briefcase,
  MapPin,
  FileText,
  CheckCircle2,
  User,
} from "lucide-react";

import { useNavigate } from "react-router";

import { useApp } from "../../context/AppContext";
import { getStorageUrl } from "../../../lib/api";

export function HiredPage() {
  const navigate = useNavigate();
  const { state } = useApp();
  const [selectedApp, setSelectedApp] = useState<any>(null);

  /* =========================
     HIRED APPLICANTS
     FIX: tidak pakai state.users atau companyJobs filter,
          langsung pakai workerProfile dari application
  ========================= */

  const hiredApplicants = state.applications.filter(
    (app) => app.status === "Hired",
  );

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold dark:text-white">
            Hired Candidates
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Candidates successfully hired
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate("/company")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </div>

      {/* EMPTY */}
      {hiredApplicants.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <UserCheck className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold dark:text-white">
              No Hired Candidates Yet
            </h2>
            <p className="text-gray-500 mt-2">
              Hired candidates will appear here
            </p>
          </CardContent>
        </Card>
      )}

      {/* HIRED LIST */}
      <div className="space-y-4">
        {hiredApplicants.map((app) => {
          const worker = app.workerProfile;
          const job = app.job;

          const displayName =
            worker?.full_name || worker?.username || "Unknown Worker";
          const initial = displayName.charAt(0).toUpperCase();

          return (
            <Card key={app.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {/* AVATAR */}
                    {worker?.profile_photo ? (
                      <img
                        src={getStorageUrl(worker.profile_photo) || ""}
                        alt={displayName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white font-semibold text-lg">
                        {initial}
                      </div>
                    )}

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

                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Hired</Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-3 pt-0">
                {/* POSITION */}
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Briefcase className="w-4 h-4 shrink-0" />
                  Hired for:
                  <span className="font-medium dark:text-white">
                    {job?.job_title || "Unknown Position"}
                  </span>
                </div>

                {/* MATCH SCORE */}
                {app.matchScore > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Match Score:</span>
                    <Badge variant="outline">{app.matchScore}%</Badge>
                  </div>
                )}

                {/* SKILLS */}
                {(worker?.skills?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {worker?.skills?.slice(0, 6).map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* CV */}
                {worker?.cv && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <p className="text-sm font-medium dark:text-white truncate max-w-[200px]">
                        {worker.cv}
                      </p>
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
                <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                  <div className="flex items-center justify-center gap-2 flex-1 py-2 px-3 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Successfully Hired
                  </div>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setSelectedApp(app)}
                  >
                    <User className="w-4 h-4 mr-2" />
                    View Full Profile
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

export default HiredPage;