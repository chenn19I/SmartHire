// Candidate Matching page for companies

import { useState } from "react";

import { Card, CardContent } from "../../components/ui/card";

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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";

import { CandidateProfileModal } from "../../components/CandidateProfileModal";
import { toast } from "sonner";

import {
  Search,
  Award,
  MapPin,
  Briefcase,
  Mail,
  Eye,
  CalendarDays,
  Clock3,
} from "lucide-react";

import { useApp } from "../../context/AppContext";
import { getStorageUrl } from "../../../lib/api";

const getInitial = (name: string) =>
  name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

function CandidateCard({
  candidate,
  schedule,
  actions,
}: {
  candidate: any;
  schedule?: { date?: string; time?: string };
  actions: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start gap-6">
          {/* AVATAR */}
          {candidate.avatarUrl ? (
            <img
              src={getStorageUrl(candidate.avatarUrl) || ""}
              alt={candidate.name}
              className="w-16 h-16 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-xl shrink-0">
              {getInitial(candidate.name)}
            </div>
          )}

          {/* INFO */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-3 gap-2">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-semibold text-lg dark:text-white">
                    {candidate.name}
                  </h3>

                  {candidate.matchPercentage > 0 && (
                    <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <Award className="w-3 h-3 mr-1" />
                      {candidate.matchPercentage}% Match
                    </Badge>
                  )}
                </div>

                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Applied for:{" "}
                  <span className="font-medium dark:text-white">
                    {candidate.appliedJob}
                  </span>
                </p>
              </div>

              <Badge variant="outline" className="shrink-0">
                {candidate.status}
              </Badge>
            </div>

            {/* META */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3">
              {candidate.location && (
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <MapPin className="w-3 h-3" />
                  {candidate.location}
                </div>
              )}
              {candidate.email && (
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Mail className="w-3 h-3" />
                  {candidate.email}
                </div>
              )}
            </div>

            {/* INTERVIEW SCHEDULE */}
            {(schedule?.date || schedule?.time) && (
              <div className="mb-3 space-y-1 p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800">
                {schedule?.date && (
                  <div className="flex items-center gap-2 text-sm text-purple-800 dark:text-purple-200">
                    <CalendarDays className="w-4 h-4" />
                    Interview Date:{" "}
                    <span className="font-medium">{schedule.date}</span>
                  </div>
                )}
                {schedule?.time && (
                  <div className="flex items-center gap-2 text-sm text-purple-800 dark:text-purple-200">
                    <Clock3 className="w-4 h-4" />
                    Interview Time:{" "}
                    <span className="font-medium">{schedule.time}</span>
                  </div>
                )}
              </div>
            )}

            {/* SKILLS */}
            {candidate.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {candidate.skills.slice(0, 6).map((skill: string) => (
                  <Badge key={skill} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {candidate.skills.length > 6 && (
                  <Badge variant="secondary" className="text-xs">
                    +{candidate.skills.length - 6} more
                  </Badge>
                )}
              </div>
            )}

            {/* ACTIONS */}
            <div className="flex flex-wrap gap-2">{actions}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CandidateMatching() {
  const { state, updateApplicationStatus } = useApp();

  /* =========================
     STATES
  ========================= */

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [filterMatch, setFilterMatch] = useState<string>("all");
  const [interviewSchedules, setInterviewSchedules] = useState<Record<string, { date?: string; time?: string }>>({});

  /* =========================
     CANDIDATES
     FIX: pakai workerProfile dari application langsung,
          tidak bergantung pada state.users atau companyJobIds
  ========================= */

  const candidates = state.applications.map((app) => {
    const worker = app.workerProfile;
    const job = app.job;

    return {
      applicationId: app.id,
      rawApp: app,
      // identitas
      id: worker?.id || app.candidateId,
      name: worker?.full_name || worker?.username || "Unknown Worker",
      username: worker?.username || "",
      email: worker?.email || "",
      // lokasi
      city: worker?.city || "",
      country: worker?.country || "",
      location: [worker?.city, worker?.country].filter(Boolean).join(", ") || "Remote",
      // profil
      bio: worker?.bio || "",
      avatarUrl: worker?.profile_photo || "",
      skills: worker?.skills || [],
      cv: worker?.cv || "",
      // job
      appliedJob: job?.job_title || "Unknown Position",
      jobId: app.jobId,
      // status & score
      status: app.status,
      matchPercentage: app.matchScore ?? 0,
      appliedAt: app.appliedAt,
      interviewDate: app.interviewDate || "",
      interviewTime: app.interviewTime || "",
    };
  });

  /* =========================
     FILTER
  ========================= */

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      !searchTerm ||
      candidate.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.appliedJob?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.skills?.some((skill: string) =>
        skill.toLowerCase().includes(searchTerm.toLowerCase()),
      );

    const matchesFilter =
      filterMatch === "all" ||
      (filterMatch === "high" && candidate.matchPercentage >= 85) ||
      (filterMatch === "medium" &&
        candidate.matchPercentage >= 70 &&
        candidate.matchPercentage < 85);

    return matchesSearch && matchesFilter;
  });

  /* =========================
     VIEW PROFILE & SCHEDULE HELPER
  ========================= */

  const handleViewProfile = (candidate: any) => {
    setSelectedApp(candidate.rawApp);
  };

  const getSchedule = (candidate: any) => ({
    date:
      interviewSchedules[candidate.applicationId]?.date ??
      candidate.interviewDate,
    time:
      interviewSchedules[candidate.applicationId]?.time ??
      candidate.interviewTime,
  });

  const handleScheduleInterview = async (candidate: any) => {
    const sched = getSchedule(candidate);
    await updateApplicationStatus(candidate.applicationId, "Interview", {
      interview_date: sched.date || undefined,
      interview_time: sched.time || undefined,
    });
    toast.success(`Interview scheduled for ${candidate.name}`);
  };

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold dark:text-white">
          Candidate Matching
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Realtime candidates who applied to your jobs
        </p>
      </div>

      {/* FILTER */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search candidates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={filterMatch} onValueChange={setFilterMatch}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Match Score" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Matches</SelectItem>
            <SelectItem value="high">High (85%+)</SelectItem>
            <SelectItem value="medium">Medium (70-84%)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* TABS */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="all">
            All Candidates ({candidates.length})
          </TabsTrigger>
          <TabsTrigger value="Applied">
            Applied ({candidates.filter((c) => c.status === "Applied").length})
          </TabsTrigger>
          <TabsTrigger value="Screening">
            Screening ({candidates.filter((c) => c.status === "Screening").length})
          </TabsTrigger>
          <TabsTrigger value="Interview">
            Interview ({candidates.filter((c) => c.status === "Interview").length})
          </TabsTrigger>
        </TabsList>

        {/* ALL */}
        <TabsContent value="all" className="space-y-4">
          {filteredCandidates.length === 0 && (
            <Card>
              <CardContent className="py-16 text-center text-gray-400">
                <Briefcase className="w-12 h-12 mx-auto mb-3" />
                <p className="font-medium">No candidates yet</p>
                <p className="text-sm mt-1">Candidates who apply will appear here</p>
              </CardContent>
            </Card>
          )}
          {filteredCandidates.map((candidate) => (
            <CandidateCard
              key={candidate.applicationId}
              candidate={candidate}
              schedule={getSchedule(candidate)}
              actions={
                <>
                  <Button size="sm" onClick={() => handleViewProfile(candidate)}>
                    <Eye className="w-4 h-4 mr-1" />
                    View Profile
                  </Button>
                  {candidate.status === "Applied" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-amber-400 text-amber-600 hover:bg-amber-50 dark:border-amber-500/40 dark:text-amber-300 dark:hover:bg-amber-500/15"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Screening")
                      }
                    >
                      Move to Screening
                    </Button>
                  )}
                  {candidate.status === "Screening" && (
                    <Button
                      size="sm"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Interview")
                      }
                    >
                      Schedule Interview
                    </Button>
                  )}
                  {(candidate.status === "Interview" || candidate.status === "Screening") && (
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Hired")
                      }
                    >
                      Hire
                    </Button>
                  )}
                  {candidate.status !== "Rejected" && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Rejected")
                      }
                    >
                      Reject
                    </Button>
                  )}
                </>
              }
            />
          ))}
        </TabsContent>

        {/* APPLIED */}
        <TabsContent value="Applied" className="space-y-4">
          {filteredCandidates
            .filter((c) => c.status === "Applied")
            .map((candidate) => (
              <CandidateCard
                key={candidate.applicationId}
                candidate={candidate}
                schedule={getSchedule(candidate)}
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => handleViewProfile(candidate)}>
                      <Eye className="w-4 h-4 mr-1" />
                      View Profile
                    </Button>
                    <Button
                      size="sm"
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Screening")
                      }
                    >
                      Move to Screening
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Rejected")
                      }
                    >
                      Reject
                    </Button>
                  </>
                }
              />
            ))}
        </TabsContent>

        {/* SCREENING */}
        <TabsContent value="Screening" className="space-y-4">
          {filteredCandidates
            .filter((c) => c.status === "Screening")
            .map((candidate) => (
              <Card key={candidate.applicationId}>
                <CardContent className="p-6 space-y-4">
                  {/* TOP */}
                  <div className="flex items-start gap-4">
                    {candidate.avatarUrl ? (
                      <img
                        src={getStorageUrl(candidate.avatarUrl) || ""}
                        alt={candidate.name}
                        className="w-12 h-12 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center text-white font-semibold shrink-0">
                        {getInitial(candidate.name)}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold dark:text-white">{candidate.name}</h3>
                        {candidate.matchPercentage > 0 && (
                          <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                            {candidate.matchPercentage}% Match
                          </Badge>
                        )}
                        <Badge variant="outline">Screening</Badge>
                      </div>
                      <p className="text-sm text-gray-500">{candidate.appliedJob}</p>
                    </div>
                  </div>

                  {/* SKILLS */}
                  {candidate.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {candidate.skills.slice(0, 6).map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* SCHEDULE DATE + TIME */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block dark:text-white">
                        Interview Date
                      </label>
                      <div className="relative">
                        <CalendarDays className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="date"
                          className="pl-10"
                          value={
                            interviewSchedules[candidate.applicationId]?.date ??
                            candidate.interviewDate ??
                            ""
                          }
                          onChange={(e) =>
                            setInterviewSchedules({
                              ...interviewSchedules,
                              [candidate.applicationId]: {
                                ...interviewSchedules[candidate.applicationId],
                                date: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block dark:text-white">
                        Interview Time
                      </label>
                      <div className="relative">
                        <Clock3 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="time"
                          className="pl-10"
                          value={
                            interviewSchedules[candidate.applicationId]?.time ??
                            candidate.interviewTime ??
                            ""
                          }
                          onChange={(e) =>
                            setInterviewSchedules({
                              ...interviewSchedules,
                              [candidate.applicationId]: {
                                ...interviewSchedules[candidate.applicationId],
                                time: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => handleViewProfile(candidate)}>
                      <Eye className="w-4 h-4 mr-2" />
                      View Profile
                    </Button>
                    <Button onClick={() => handleScheduleInterview(candidate)}>
                      Schedule Interview
                    </Button>
                    <Button
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Hired")
                      }
                    >
                      Hire
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Rejected")
                      }
                    >
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
        </TabsContent>

        {/* INTERVIEW */}
        <TabsContent value="Interview" className="space-y-4">
          {filteredCandidates
            .filter((c) => c.status === "Interview")
            .map((candidate) => (
              <CandidateCard
                key={candidate.applicationId}
                candidate={candidate}
                schedule={getSchedule(candidate)}
                actions={
                  <>
                    <Button variant="outline" onClick={() => handleViewProfile(candidate)}>
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Hired")
                      }
                    >
                      Hire
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() =>
                        updateApplicationStatus(candidate.applicationId, "Rejected")
                      }
                    >
                      Reject
                    </Button>
                  </>
                }
              />
            ))}
        </TabsContent>
      </Tabs>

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