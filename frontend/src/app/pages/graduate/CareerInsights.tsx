// Career Insights and Skill Gap Analysis page — backed by real user profile & live jobs

import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { Input } from "../../components/ui/input";
import {
  TrendingUp,
  Target,
  Award,
  AlertCircle,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "../../context/AppContext";

export function CareerInsights() {
  const { state, saveWorkerProfile } = useApp();
  const navigate = useNavigate();

  const currentUser = state.currentUser;
  const userSkills = currentUser?.skills || [];
  const normalizedUserSkills = useMemo(
    () => new Set(userSkills.map((s) => s.toLowerCase().trim())),
    [userSkills],
  );

  const [newSkill, setNewSkill] = useState("");
  const [savingSkill, setSavingSkill] = useState(false);

  const publishedJobs = useMemo(
    () =>
      (state.jobs || []).filter(
        (j) => j.status !== "Draft" && j.status !== "Closed",
      ),
    [state.jobs],
  );

  // Compute real skill gaps from live job market demand
  const skillGaps = useMemo(() => {
    const demandCount: Record<string, { name: string; count: number; categories: Set<string> }> = {};

    publishedJobs.forEach((job) => {
      (job.skills || []).forEach((skill) => {
        const key = skill.toLowerCase().trim();
        if (!key || normalizedUserSkills.has(key)) return;
        if (!demandCount[key]) {
          demandCount[key] = { name: skill, count: 0, categories: new Set() };
        }
        demandCount[key].count += 1;
        if (job.category) demandCount[key].categories.add(job.category);
      });
    });

    return Object.values(demandCount)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
      .map((item) => ({
        skill: item.name,
        demandJobs: item.count,
        importance: item.count >= 2 ? "High" : "Medium",
        categories: Array.from(item.categories),
      }));
  }, [publishedJobs, normalizedUserSkills]);

  // Compute career paths from live job categories
  const careerPaths = useMemo(() => {
    const groups: Record<
      string,
      { jobsCount: number; salaries: number[]; requiredSkills: Set<string> }
    > = {};

    publishedJobs.forEach((job) => {
      const cat = job.category || "General Tech";
      if (!groups[cat]) {
        groups[cat] = { jobsCount: 0, salaries: [], requiredSkills: new Set() };
      }
      groups[cat].jobsCount += 1;
      const sal = Number(job.salary);
      if (!isNaN(sal) && sal > 0) groups[cat].salaries.push(sal);
      (job.skills || []).forEach((s) => groups[cat].requiredSkills.add(s));
    });

    return Object.entries(groups)
      .map(([title, info]) => {
        const req = Array.from(info.requiredSkills);
        const matchedCount = req.filter((s) =>
          normalizedUserSkills.has(s.toLowerCase().trim()),
        ).length;
        const matchPercentage =
          req.length > 0 ? Math.round((matchedCount / req.length) * 100) : 50;
        const avgSal =
          info.salaries.length > 0
            ? Math.round(
                info.salaries.reduce((a, b) => a + b, 0) / info.salaries.length,
              )
            : 0;

        return {
          title,
          jobsCount: info.jobsCount,
          requiredSkills: req.slice(0, 8),
          matchPercentage,
          avgSalary: avgSal
            ? `Rp ${new Intl.NumberFormat("id-ID").format(avgSal)} / bulan`
            : "Competitive",
          isAiPick: currentUser?.aiRecommendation === title,
        };
      })
      .sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [publishedJobs, normalizedUserSkills, currentUser?.aiRecommendation]);

  const handleAddSkill = async () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (userSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      toast.info("Skill already in your profile");
      return;
    }
    setSavingSkill(true);
    const updated = [...userSkills, trimmed];
    const res = await saveWorkerProfile({ skills: JSON.stringify(updated) });
    setSavingSkill(false);
    if (res.success) {
      setNewSkill("");
      toast.success(`"${trimmed}" added to your profile`);
    } else {
      toast.error(res.error || "Failed to add skill");
    }
  };

  const handleRemoveSkill = async (skillName: string) => {
    const updated = userSkills.filter((s) => s !== skillName);
    const res = await saveWorkerProfile({ skills: JSON.stringify(updated) });
    if (res.success) {
      toast.success(`"${skillName}" removed`);
    } else {
      toast.error(res.error || "Failed to remove skill");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Career Insights
          </h1>
          <p className="text-slate-600 dark:text-gray-400 mt-1">
            Realtime skill gap analysis & career paths based on live job postings and your profile
          </p>
        </div>
        {currentUser?.aiRecommendation && (
          <Badge className="bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30 px-3 py-1.5 text-sm">
            <Sparkles className="w-4 h-4 mr-1.5" />
            AI Focus: {currentUser.aiRecommendation}
          </Badge>
        )}
      </div>

      {/* SKILL GAP ANALYSIS */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Skill Gap Analysis</CardTitle>
              <CardDescription>
                In-demand skills from active job listings missing from your profile
              </CardDescription>
            </div>
            <div className="w-11 h-11 bg-amber-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-orange-400" />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {skillGaps.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              Your profile already covers the top skills required across current open jobs!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skillGaps.map((gap) => (
                <div
                  key={gap.skill}
                  className="p-4 border border-slate-200 dark:border-slate-700 rounded-xl flex items-start justify-between gap-3 bg-white dark:bg-slate-800/70"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white">
                        {gap.skill}
                      </h4>
                      <Badge
                        variant="outline"
                        className={
                          gap.importance === "High"
                            ? "border-red-300 text-red-700 dark:border-red-500/40 dark:text-red-300"
                            : "border-amber-300 text-amber-700 dark:border-amber-500/40 dark:text-amber-300"
                        }
                      >
                        {gap.importance} Priority
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-gray-400">
                      Requested in {gap.demandJobs} open job(s)
                      {gap.categories.length > 0
                        ? ` • ${gap.categories.join(", ")}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigate(`/graduate/jobs?q=${encodeURIComponent(gap.skill)}`)
                    }
                  >
                    Jobs
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* CAREER PATHS FROM LIVE CATEGORIES */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Role Readiness & Career Paths</CardTitle>
              <CardDescription>
                Your skill compatibility with active job categories
              </CardDescription>
            </div>
            <div className="w-11 h-11 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {careerPaths.length === 0 ? (
            <p className="text-center py-6 text-slate-500 text-sm">
              No active job categories available yet.
            </p>
          ) : (
            careerPaths.map((path, index) => (
              <div
                key={path.title}
                className="p-5 border border-slate-200 dark:border-gray-700 rounded-xl space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-semibold shrink-0">
                      {index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-lg text-slate-900 dark:text-white">
                          {path.title}
                        </h4>
                        {path.isAiPick && (
                          <Badge className="bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">AI Match</Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {path.jobsCount} open job(s) • Average: {path.avgSalary}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-sky-600" />
                    <span className="font-bold text-sky-600">
                      {path.matchPercentage}% Match
                    </span>
                  </div>
                </div>

                <Progress value={path.matchPercentage} className="h-2" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {path.requiredSkills.map((skill) => {
                      const has = normalizedUserSkills.has(skill.toLowerCase());
                      return (
                        <Badge
                          key={skill}
                          variant={has ? "secondary" : "outline"}
                          className={
                            has
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30"
                              : "text-xs"
                          }
                        >
                          {has ? `✓ ${skill}` : skill}
                        </Badge>
                      );
                    })}
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    onClick={() =>
                      navigate(`/graduate/jobs?q=${encodeURIComponent(path.title)}`)
                    }
                  >
                    Find Related Jobs
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* PERSISTENT PROFILE SKILLS */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-600" />
            Your Saved Profile Skills ({userSkills.length})
          </CardTitle>
          <CardDescription>
            Changes here update your SmartHire profile immediately
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add skill (e.g. TypeScript, Docker, Figma)"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
            />
            <Button onClick={handleAddSkill} disabled={savingSkill}>
              <Plus className="w-4 h-4 mr-1.5" />
              {savingSkill ? "Adding..." : "Add Skill"}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {userSkills.length > 0 ? (
              userSkills.map((skill) => (
                <div
                  key={skill}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800/50 text-sm"
                >
                  <span className="font-medium text-slate-800 dark:text-white">
                    {skill}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                    title={`Remove ${skill}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 italic">
                No skills saved yet. Add skills above or upload your CV in Settings.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
