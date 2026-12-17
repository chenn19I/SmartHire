// src/app/pages/graduate/Settings.tsx

import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Switch } from "../../components/ui/switch";
import { Separator } from "../../components/ui/separator";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import {
  User,
  Building2,
  Save,
  X,
  Plus,
  Briefcase,
  GraduationCap,
  Trash2,
  Pencil,
  FileText,
  ExternalLink,
  Sparkles,
  Shield,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import {
  useApp,
  computeProfileCompleteness,
  WorkerExperience,
  WorkerEducation,
} from "../../context/AppContext";
import { api, getStorageUrl } from "../../../lib/api";

export function Settings() {
  const {
    state,
    saveWorkerProfile,
    removeWorkerCv,
    saveCompanyProfile,
    addExperience,
    updateExperience,
    deleteExperience,
    addEducation,
    updateEducation,
    deleteEducation,
  } = useApp();

  const currentUser = state.currentUser;
  const isRecruiter = currentUser?.role === "Company";
  const completeness = computeProfileCompleteness(currentUser);

  // Basic & Profile state
  const [name, setName] = useState(currentUser?.name || "");
  const [username, setUsername] = useState(currentUser?.username || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [dateOfBirth, setDateOfBirth] = useState(currentUser?.dateOfBirth || "");
  const [gender, setGender] = useState<"Male" | "Female" | "">(currentUser?.gender || "");
  const [city, setCity] = useState(currentUser?.city || "");
  const [country, setCountry] = useState(currentUser?.country || "");
  const [companyName, setCompanyName] = useState(currentUser?.companyName || "");
  const [companyWebsite, setCompanyWebsite] = useState(currentUser?.companyWebsite || "");
  const [teamSize, setTeamSize] = useState(currentUser?.teamSize || "");
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser?.linkedinUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState(currentUser?.portfolioUrl || "");
  const [bio, setBio] = useState(currentUser?.bio || "");

  // Skills
  const [skills, setSkills] = useState<string[]>(currentUser?.skills || []);
  const [newSkill, setNewSkill] = useState("");

  // Files + local preview
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [cv, setCv] = useState<File | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [removingCv, setRemovingCv] = useState(false);

  // Preferences
  const [emailNotifications, setEmailNotifications] = useState(
    currentUser?.emailNotifications ?? true,
  );
  const [pushNotifications, setPushNotifications] = useState(
    currentUser?.pushNotifications ?? true,
  );
  const [publicProfile, setPublicProfile] = useState(
    currentUser?.publicProfile ?? true,
  );

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Experience form state
  const [editingExpId, setEditingExpId] = useState<number | null>(null);
  const [expCompany, setExpCompany] = useState("");
  const [expPosition, setExpPosition] = useState("");
  const [expStartDate, setExpStartDate] = useState("");
  const [expEndDate, setExpEndDate] = useState("");
  const [expIsCurrent, setExpIsCurrent] = useState(false);
  const [expDescription, setExpDescription] = useState("");
  const [savingExp, setSavingExp] = useState(false);

  // Education form state
  const [editingEduId, setEditingEduId] = useState<number | null>(null);
  const [eduInstitution, setEduInstitution] = useState("");
  const [eduDegree, setEduDegree] = useState("S1");
  const [eduField, setEduField] = useState("");
  const [eduStartYear, setEduStartYear] = useState("2020");
  const [eduEndYear, setEduEndYear] = useState("2024");
  const [savingEdu, setSavingEdu] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name || "");
    setUsername(currentUser.username || "");
    setEmail(currentUser.email || "");
    setPhone(currentUser.phone || "");
    setDateOfBirth(currentUser.dateOfBirth || "");
    setGender(currentUser.gender || "");
    setCity(currentUser.city || "");
    setCountry(currentUser.country || "");
    setCompanyName(currentUser.companyName || "");
    setCompanyWebsite(currentUser.companyWebsite || "");
    setTeamSize(currentUser.teamSize || "");
    setLinkedinUrl(currentUser.linkedinUrl || "");
    setPortfolioUrl(currentUser.portfolioUrl || "");
    setBio(currentUser.bio || "");
    setSkills(currentUser.skills || []);
    setEmailNotifications(currentUser.emailNotifications ?? true);
    setPushNotifications(currentUser.pushNotifications ?? true);
    setPublicProfile(currentUser.publicProfile ?? true);
  }, [currentUser]);

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let result: any;

      if (!isRecruiter) {
        result = await saveWorkerProfile({
          email,
          email_notifications: emailNotifications,
          push_notifications: pushNotifications,
          public_profile: publicProfile,
          full_name: name,
          username,
          phone_number: phone,
          date_of_birth: dateOfBirth,
          gender,
          city,
          country,
          bio,
          linkedin_profile: linkedinUrl,
          portofolio_url: portfolioUrl,
          profile_photo: profilePhoto,
          cv,
          skills: JSON.stringify(skills),
        });
      } else {
        result = await saveCompanyProfile({
          email,
          email_notifications: emailNotifications,
          push_notifications: pushNotifications,
          pic_name: name,
          username,
          phone_number: phone,
          company_name: companyName,
          company_website: companyWebsite,
          company_size: teamSize,
          logo,
        });
      }

      if (!result?.success) {
        toast.error(result?.error || "Failed to save settings");
        return;
      }

      setProfilePhoto(null);
      setPhotoPreviewUrl(null);
      setCv(null);
      setLogo(null);
      setLogoPreviewUrl(null);
      toast.success("Profile & settings saved successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveCv = async () => {
    setRemovingCv(true);
    const res = await removeWorkerCv();
    setRemovingCv(false);
    if (res.success) {
      toast.success("CV removed");
    } else {
      toast.error(res.error || "Failed to remove CV");
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill all password fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }
    setUpdatingPassword(true);
    try {
      await api.post("/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully!");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const resetExpForm = () => {
    setEditingExpId(null);
    setExpCompany("");
    setExpPosition("");
    setExpStartDate("");
    setExpEndDate("");
    setExpIsCurrent(false);
    setExpDescription("");
  };

  const handleSaveExperience = async () => {
    if (!expCompany.trim() || !expPosition.trim()) {
      toast.error("Company name and position are required");
      return;
    }
    setSavingExp(true);
    const payload = {
      company_name: expCompany.trim(),
      position: expPosition.trim(),
      start_date: expStartDate || null,
      end_date: expIsCurrent ? null : expEndDate || null,
      is_current: expIsCurrent,
      description: expDescription.trim() || null,
    };
    const res = editingExpId
      ? await updateExperience(editingExpId, payload)
      : await addExperience(payload);
    setSavingExp(false);

    if (res.success) {
      toast.success(editingExpId ? "Experience updated" : "Experience added");
      resetExpForm();
    } else {
      toast.error(res.error || "Failed to save experience");
    }
  };

  const startEditExperience = (exp: WorkerExperience) => {
    setEditingExpId(exp.id);
    setExpCompany(exp.company_name);
    setExpPosition(exp.position);
    setExpStartDate(exp.start_date || "");
    setExpEndDate(exp.end_date || "");
    setExpIsCurrent(Boolean(exp.is_current));
    setExpDescription(exp.description || "");
  };

  const resetEduForm = () => {
    setEditingEduId(null);
    setEduInstitution("");
    setEduDegree("S1");
    setEduField("");
    setEduStartYear("2020");
    setEduEndYear("2024");
  };

  const handleSaveEducation = async () => {
    if (!eduInstitution.trim() || !eduField.trim()) {
      toast.error("Institution and field of study are required");
      return;
    }
    setSavingEdu(true);
    const payload = {
      institution: eduInstitution.trim(),
      degree: eduDegree.trim() || "S1",
      field_of_study: eduField.trim(),
      start_year: Number(eduStartYear) || 2020,
      end_year: Number(eduEndYear) || 2024,
    };
    const res = editingEduId
      ? await updateEducation(editingEduId, payload)
      : await addEducation(payload);
    setSavingEdu(false);

    if (res.success) {
      toast.success(editingEduId ? "Education updated" : "Education added");
      resetEduForm();
    } else {
      toast.error(res.error || "Failed to save education");
    }
  };

  const startEditEducation = (edu: WorkerEducation) => {
    setEditingEduId(edu.id);
    setEduInstitution(edu.institution);
    setEduDegree(edu.degree);
    setEduField(edu.field_of_study);
    setEduStartYear(String(edu.start_year));
    setEduEndYear(String(edu.end_year));
  };

  const avatarSrc = photoPreviewUrl || getStorageUrl(currentUser?.avatarUrl);
  const logoSrc = logoPreviewUrl || getStorageUrl(currentUser?.logoUrl);
  const cvUrl = getStorageUrl(currentUser?.cvFileName);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* HEADER + PROFILE COMPLETENESS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Profile & Settings
            </h1>
            <Badge className="bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30">
              {isRecruiter ? "Company Account" : "Worker Account"}
            </Badge>
          </div>
          <p className="text-slate-600 dark:text-gray-400 mt-1">
            {isRecruiter
              ? "Manage your company profile, branding, and account preferences"
              : "Complete your profile, CV, experience, and skills to boost your job match score"}
          </p>
        </div>

        <Button onClick={handleSave} disabled={isSaving} className="shrink-0">
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* PROFILE COMPLETENESS BAR */}
      <Card className="border-slate-200 dark:border-slate-700 bg-gradient-to-r from-sky-50/80 to-white dark:from-slate-800 dark:to-slate-800/90">
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-600" />
              <span className="text-sm font-semibold text-slate-800 dark:text-white">
                Profile Completeness
              </span>
            </div>
            <span className="text-sm font-bold text-sky-600">{completeness}%</span>
          </div>
          <Progress value={completeness} className="h-2" />
        </CardContent>
      </Card>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="flex flex-wrap h-auto gap-1 p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <TabsTrigger value="profile">
            {isRecruiter ? "Company Info" : "Profile & CV"}
          </TabsTrigger>
          {!isRecruiter && <TabsTrigger value="skills">Skills & AI</TabsTrigger>}
          {!isRecruiter && (
            <TabsTrigger value="experience">
              Experience ({currentUser?.experiences?.length || 0})
            </TabsTrigger>
          )}
          {!isRecruiter && (
            <TabsTrigger value="education">
              Education ({currentUser?.educations?.length || 0})
            </TabsTrigger>
          )}
          <TabsTrigger value="security">Preferences & Security</TabsTrigger>
        </TabsList>

        {/* TAB 1: PROFILE & CV */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                {isRecruiter ? (
                  <Building2 className="w-5 h-5 text-sky-600" />
                ) : (
                  <User className="w-5 h-5 text-sky-600" />
                )}
                <CardTitle>
                  {isRecruiter ? "Company Information" : "Personal Information"}
                </CardTitle>
              </div>
              <CardDescription>
                {isRecruiter
                  ? "This information appears on your job postings"
                  : "Keep your personal details and contact links accurate for recruiters"}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {!isRecruiter ? (
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-700">
                  <img
                    alt="Profile"
                    src={
                      avatarSrc ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(name || username || "User")}`
                    }
                    className="w-20 h-20 rounded-full object-cover border border-slate-200"
                  />
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="settings-profile-photo">Profile Photo</Label>
                    <Input
                      id="settings-profile-photo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setProfilePhoto(file);
                          setPhotoPreviewUrl(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-gray-800/50 border border-slate-200 dark:border-gray-700">
                  <img
                    alt="Company Logo"
                    src={
                      logoSrc ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(companyName || "Co")}`
                    }
                    className="w-20 h-20 rounded-xl object-contain border border-slate-200 bg-white p-1"
                  />
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="settings-logo">Company Logo</Label>
                    <Input
                      id="settings-logo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setLogo(file);
                          setLogoPreviewUrl(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="settings-name">
                    {isRecruiter ? "PIC Name" : "Full Name"}
                  </Label>
                  <Input
                    id="settings-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="settings-username">Username</Label>
                  <Input
                    id="settings-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="settings-email">Email</Label>
                  <Input
                    id="settings-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="settings-phone">Phone Number</Label>
                  <Input
                    id="settings-phone"
                    placeholder="+628123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              {isRecruiter ? (
                <>
                  <Separator />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="settings-company-name">Company Name</Label>
                      <Input
                        id="settings-company-name"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="settings-team-size">Company Size</Label>
                      <select
                        id="settings-team-size"
                        value={teamSize}
                        onChange={(e) => setTeamSize(e.target.value)}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="">Select size...</option>
                        <option value="1">1–10 employees</option>
                        <option value="11">11–50 employees</option>
                        <option value="51">51–200 employees</option>
                        <option value="201">201–500 employees</option>
                        <option value="501">501–1000 employees</option>
                        <option value="1001">1000+ employees</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="settings-company-website">Company Website</Label>
                    <Input
                      id="settings-company-website"
                      placeholder="https://yourcompany.com"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <Separator />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="settings-dob">Date of Birth</Label>
                      <Input
                        id="settings-dob"
                        type="date"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="settings-gender">Gender</Label>
                      <select
                        id="settings-gender"
                        value={gender}
                        onChange={(e) =>
                          setGender(e.target.value as "Male" | "Female" | "")
                        }
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="">Select gender...</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="settings-city">City</Label>
                      <Input
                        id="settings-city"
                        placeholder="Jakarta Selatan"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="settings-country">Country</Label>
                      <Input
                        id="settings-country"
                        placeholder="Indonesia"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="settings-linkedin">LinkedIn URL</Label>
                      <Input
                        id="settings-linkedin"
                        placeholder="https://linkedin.com/in/..."
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="settings-portfolio">Portfolio / GitHub URL</Label>
                      <Input
                        id="settings-portfolio"
                        placeholder="https://github.com/..."
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="settings-bio">About / Summary</Label>
                    <textarea
                      id="settings-bio"
                      value={bio}
                      rows={4}
                      placeholder="Tell employers about yourself, key achievements, and career focus..."
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                    />
                  </div>

                  <Separator />

                  {/* CV UPLOAD + PREVIEW */}
                  <div className="space-y-3">
                    <Label htmlFor="settings-cv">Resume / CV (PDF, DOC, DOCX)</Label>
                    {currentUser?.cvFileName && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-gray-800/60 border border-slate-200 dark:border-gray-700">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-5 h-5 text-sky-600 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {currentUser.cvFileName}
                            </p>
                            <p className="text-xs text-emerald-600">
                              Active CV ready for job applications & AI review
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {cvUrl && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(cvUrl, "_blank")}
                            >
                              <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                              View CV
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={removingCv}
                            onClick={handleRemoveCv}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                            {removingCv ? "Removing..." : "Remove"}
                          </Button>
                        </div>
                      </div>
                    )}
                    <Input
                      id="settings-cv"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setCv(e.target.files[0]);
                      }}
                    />
                    {cv && (
                      <p className="text-xs text-sky-600 font-medium">
                        Selected new CV: {cv.name} — click &ldquo;Save Changes&rdquo; to upload & analyze
                      </p>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Button className="w-full" onClick={handleSave} disabled={isSaving}>
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? "Saving Profile..." : "Save Profile & Settings"}
          </Button>
        </TabsContent>

        {/* TAB 2: SKILLS & AI (WORKER ONLY) */}
        {!isRecruiter && (
          <TabsContent value="skills" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Skills</CardTitle>
                <CardDescription>
                  Skills are auto-extracted from your CV and can also be managed manually
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a skill (e.g. React, Python, SQL)"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                  />
                  <Button type="button" onClick={handleAddSkill} variant="secondary">
                    <Plus className="w-4 h-4 mr-1" /> Add
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {skills.length > 0 ? (
                    skills.map((skill, index) => (
                      <Badge
                        key={`${skill}-${index}`}
                        variant="secondary"
                        className="flex items-center gap-1 pr-1 py-1"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="text-slate-500 hover:text-red-500 ml-1 rounded-full p-0.5 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 italic">No skills added yet.</p>
                  )}
                </div>

                <Button onClick={handleSave} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? "Saving..." : "Save Skills"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-sky-600" />
                    AI Resume Analysis
                  </CardTitle>
                  <CardDescription>
                    Automated role fit & skill extraction from your uploaded CV
                  </CardDescription>
                </div>
                {currentUser?.cvFileName && (
                  <Link to="/graduate/ai-feedback">
                    <Button variant="outline" size="sm">
                      Open AI CV Feedback
                    </Button>
                  </Link>
                )}
              </CardHeader>
              <CardContent>
                {currentUser?.aiRecommendation ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="border rounded-xl p-4 bg-slate-50 dark:bg-gray-800/50">
                      <p className="text-xs text-slate-500 mb-1">Recommended Role</p>
                      <p className="font-semibold text-lg text-slate-900 dark:text-white">
                        {currentUser.aiRecommendation}
                      </p>
                    </div>
                    <div className="border rounded-xl p-4 bg-slate-50 dark:bg-gray-800/50">
                      <p className="text-xs text-slate-500 mb-1">Model Confidence</p>
                      <p className="font-semibold text-lg text-sky-600">
                        {currentUser.aiConfidence}
                      </p>
                    </div>
                    <div className="border rounded-xl p-4 bg-slate-50 dark:bg-gray-800/50">
                      <p className="text-xs text-slate-500 mb-1">MAE Score</p>
                      <p className="font-semibold text-lg text-slate-900 dark:text-white">
                        {currentUser.aiMaeScore}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 border rounded-xl border-dashed text-slate-500 text-sm">
                    Upload your CV in the &ldquo;Profile & CV&rdquo; tab to see AI recommendations.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* TAB 3: EXPERIENCE (WORKER ONLY) */}
        {!isRecruiter && (
          <TabsContent value="experience" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-sky-600" />
                  {editingExpId ? "Edit Work Experience" : "Add Work Experience"}
                </CardTitle>
                <CardDescription>
                  Share internships, freelance work, or full-time roles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Position / Role *</Label>
                    <Input
                      placeholder="e.g. Frontend Developer Intern"
                      value={expPosition}
                      onChange={(e) => setExpPosition(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Company Name *</Label>
                    <Input
                      placeholder="e.g. PT Karya Digital"
                      value={expCompany}
                      onChange={(e) => setExpCompany(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={expStartDate}
                      onChange={(e) => setExpStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input
                      type="date"
                      disabled={expIsCurrent}
                      value={expEndDate}
                      onChange={(e) => setExpEndDate(e.target.value)}
                    />
                    <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mt-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={expIsCurrent}
                        onChange={(e) => setExpIsCurrent(e.target.checked)}
                      />
                      Currently working here
                    </label>
                  </div>
                </div>
                <div>
                  <Label>Description</Label>
                  <textarea
                    rows={3}
                    placeholder="Key responsibilities and measurable impact..."
                    value={expDescription}
                    onChange={(e) => setExpDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveExperience} disabled={savingExp}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    {savingExp
                      ? "Saving..."
                      : editingExpId
                        ? "Update Experience"
                        : "Add Experience"}
                  </Button>
                  {editingExpId && (
                    <Button variant="outline" onClick={resetExpForm}>
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {(currentUser?.experiences || []).length === 0 ? (
                <Card>
                  <CardContent className="py-10 text-center text-sm text-slate-500">
                    No work experience added yet.
                  </CardContent>
                </Card>
              ) : (
                (currentUser?.experiences || []).map((exp) => (
                  <Card key={exp.id}>
                    <CardContent className="pt-5 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {exp.position}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {exp.company_name}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {exp.start_date || "—"} –{" "}
                          {exp.is_current ? "Present" : exp.end_date || "—"}
                        </p>
                        {exp.description && (
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                            {exp.description}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEditExperience(exp)}
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={async () => {
                            const r = await deleteExperience(exp.id);
                            if (r.success) toast.success("Experience removed");
                            else toast.error(r.error || "Failed to delete");
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        )}

        {/* TAB 4: EDUCATION (WORKER ONLY) */}
        {!isRecruiter && (
          <TabsContent value="education" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-sky-600" />
                  {editingEduId ? "Edit Education" : "Add Education"}
                </CardTitle>
                <CardDescription>
                  Add your university, degree, and field of study
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Institution *</Label>
                    <Input
                      placeholder="e.g. Universitas Indonesia"
                      value={eduInstitution}
                      onChange={(e) => setEduInstitution(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Degree *</Label>
                    <Input
                      placeholder="e.g. S1, D3, S2"
                      value={eduDegree}
                      onChange={(e) => setEduDegree(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Field of Study *</Label>
                    <Input
                      placeholder="e.g. Teknik Informatika"
                      value={eduField}
                      onChange={(e) => setEduField(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Start Year</Label>
                      <Input
                        type="number"
                        value={eduStartYear}
                        onChange={(e) => setEduStartYear(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>End Year</Label>
                      <Input
                        type="number"
                        value={eduEndYear}
                        onChange={(e) => setEduEndYear(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveEducation} disabled={savingEdu}>
                    <Plus className="w-4 h-4 mr-1.5" />
                    {savingEdu
                      ? "Saving..."
                      : editingEduId
                        ? "Update Education"
                        : "Add Education"}
                  </Button>
                  {editingEduId && (
                    <Button variant="outline" onClick={resetEduForm}>
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {(currentUser?.educations || []).length === 0 ? (
                <Card>
                  <CardContent className="py-10 text-center text-sm text-slate-500">
                    No education entries added yet.
                  </CardContent>
                </Card>
              ) : (
                (currentUser?.educations || []).map((edu) => (
                  <Card key={edu.id}>
                    <CardContent className="pt-5 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {edu.institution}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {edu.degree} • {edu.field_of_study}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {edu.start_year} – {edu.end_year}
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEditEducation(edu)}
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={async () => {
                            const r = await deleteEducation(edu.id);
                            if (r.success) toast.success("Education removed");
                            else toast.error(r.error || "Failed to delete");
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        )}

        {/* TAB 5: PREFERENCES & SECURITY */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification & Privacy Preferences</CardTitle>
              <CardDescription>
                Control how SmartHire notifies you and displays your profile
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-slate-600 dark:text-gray-400">
                    {isRecruiter
                      ? "Receive applicant and hiring updates"
                      : "Receive updates about jobs and applications"}
                  </p>
                </div>
                <Switch
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Push Notifications</Label>
                  <p className="text-sm text-slate-600 dark:text-gray-400">
                    Get realtime in-app notifications
                  </p>
                </div>
                <Switch
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                />
              </div>
              {!isRecruiter && (
                <>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Public Profile</Label>
                      <p className="text-sm text-slate-600 dark:text-gray-400">
                        Allow companies to view your profile details
                      </p>
                    </div>
                    <Switch
                      checked={publicProfile}
                      onCheckedChange={setPublicProfile}
                    />
                  </div>
                </>
              )}
              <Button onClick={handleSave} disabled={isSaving}>
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Saving..." : "Save Preferences"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-sky-600" />
                Change Password
              </CardTitle>
              <CardDescription>
                Update your account password securely
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input
                type="password"
                placeholder="New password (min 8 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={updatingPassword}
                onClick={handleUpdatePassword}
              >
                {updatingPassword ? "Updating..." : "Update Password"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
