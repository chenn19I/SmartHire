import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Briefcase,
  ExternalLink,
  FileText,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { ApplicationWorkerProfile } from "../context/AppContext";
import { getStorageUrl } from "../../lib/api";

interface Props {
  candidate: ApplicationWorkerProfile | null;
  jobTitle?: string;
  matchScore?: number;
  status?: string;
  onClose: () => void;
}

export function CandidateProfileModal({
  candidate,
  jobTitle,
  matchScore,
  status,
  onClose,
}: Props) {
  const displayName =
    candidate?.full_name || candidate?.username || "Candidate";
  const initial = displayName.charAt(0).toUpperCase();
  const avatarUrl = getStorageUrl(candidate?.profile_photo);
  const cvUrl = getStorageUrl(candidate?.cv);

  return (
    <Dialog open={!!candidate} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Candidate Profile</DialogTitle>
          <DialogDescription>
            {jobTitle ? `Applied for ${jobTitle}` : "Detailed candidate overview"}
          </DialogDescription>
        </DialogHeader>

        {candidate && (
          <div className="space-y-6 mt-2">
            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-4">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shrink-0">
                    {initial}
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {displayName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {(candidate.city || candidate.country) && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {[candidate.city, candidate.country].filter(Boolean).join(", ")}
                      </span>
                    )}
                    {candidate.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" />
                        {candidate.email}
                      </span>
                    )}
                    {candidate.phone_number && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {candidate.phone_number}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {typeof matchScore === "number" && matchScore > 0 && (
                  <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                    {matchScore}% Match
                  </Badge>
                )}
                {status && <Badge variant="outline">{status}</Badge>}
              </div>
            </div>

            {/* LINKS */}
            {(candidate.linkedin_profile || candidate.portofolio_url) && (
              <div className="flex flex-wrap gap-2">
                {candidate.linkedin_profile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      window.open(
                        /^https?:\/\//i.test(candidate.linkedin_profile!)
                          ? candidate.linkedin_profile
                          : `https://${candidate.linkedin_profile}`,
                        "_blank",
                      )
                    }
                  >
                    <Linkedin className="w-4 h-4 mr-1.5 text-blue-600" />
                    LinkedIn
                  </Button>
                )}
                {candidate.portofolio_url && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      window.open(
                        /^https?:\/\//i.test(candidate.portofolio_url!)
                          ? candidate.portofolio_url
                          : `https://${candidate.portofolio_url}`,
                        "_blank",
                      )
                    }
                  >
                    <ExternalLink className="w-4 h-4 mr-1.5" />
                    Portfolio
                  </Button>
                )}
              </div>
            )}

            {/* ABOUT */}
            {candidate.bio && (
              <div>
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-500 mb-2">
                  About
                </h3>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {candidate.bio}
                </p>
              </div>
            )}

            {/* SKILLS */}
            <div>
              <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-500 mb-2">
                Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {candidate.skills && candidate.skills.length > 0 ? (
                  candidate.skills.map((skill, i) => (
                    <Badge key={`${skill}-${i}`} variant="secondary">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-slate-500 italic">No skills listed</span>
                )}
              </div>
            </div>

            {/* WORK EXPERIENCE */}
            {candidate.experiences && candidate.experiences.length > 0 && (
              <div>
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" />
                  Work Experience
                </h3>
                <div className="space-y-3">
                  {candidate.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">
                            {exp.position}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {exp.company_name}
                          </p>
                        </div>
                        <span className="text-xs text-slate-500 shrink-0">
                          {exp.start_date || "—"} –{" "}
                          {exp.is_current ? "Present" : exp.end_date || "—"}
                        </span>
                      </div>
                      {exp.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* EDUCATION */}
            {candidate.educations && candidate.educations.length > 0 && (
              <div>
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" />
                  Education
                </h3>
                <div className="space-y-2.5">
                  {candidate.educations.map((edu) => (
                    <div
                      key={edu.id}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">
                          {edu.institution}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {edu.degree} • {edu.field_of_study}
                        </p>
                      </div>
                      <span className="text-xs text-slate-500 shrink-0">
                        {edu.start_year} – {edu.end_year}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RESUME / CV */}
            {cvUrl && (
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Resume / CV
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {candidate.cv}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(cvUrl, "_blank")}
                >
                  View CV
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
