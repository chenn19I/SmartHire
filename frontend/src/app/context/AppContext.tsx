// src/app/context/AppContext.tsx

import { api } from "../../lib/api";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";

/* =========================
   TYPES
========================= */

export type UserRole = "Worker" | "Company" | null;

export interface WorkerExperience {
  id: number;
  company_name: string;
  position: string;
  start_date?: string | null;
  end_date?: string | null;
  is_current?: boolean;
  description?: string | null;
}

export interface WorkerEducation {
  id: number;
  institution: string;
  degree: string;
  field_of_study: string;
  start_year: number;
  end_year: number;
}

export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  name?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | "";
  city?: string;
  country?: string;
  avatarUrl?: string;
  logoUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  bio?: string;
  companyName?: string;
  companyWebsite?: string;
  teamSize?: string;
  publicProfile?: boolean;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  profileComplete?: number;
  atsScore?: number;
  skillScore?: number;
  profileScore?: number;
  skills?: string[];
  experiences?: WorkerExperience[];
  educations?: WorkerEducation[];
  cvFileName?: string;
  aiRecommendation?: string;
  aiConfidence?: string;
  aiMaeScore?: number;
  aiSkillsCount?: number;
}

export interface Job {
  category?: string;
  id: string;
  recruiterId: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  experienceLevel?: string;
  description: string;
  skills: string[];
  requirements?: string[];
  createdAt: string;
  status?: string;
}

export interface ApplicationWorkerProfile {
  id: string;
  full_name: string;
  username: string;
  email?: string;
  phone_number?: string;
  city?: string;
  country?: string;
  bio?: string;
  cv?: string;
  profile_photo?: string;
  linkedin_profile?: string;
  portofolio_url?: string;
  skills?: string[];
  experiences?: WorkerExperience[];
  educations?: WorkerEducation[];
}

export interface Application {
  id: string;
  status: string;
  applied_at?: string;
  reviewed_at?: string;
  interviewDate?: string;
  interviewTime?: string;
  interviewNotes?: string;
  workerProfile?: ApplicationWorkerProfile;
  job?: {
    id: string;
    job_title: string;
    category?: string;
    company?: string;
    location?: string;
    type?: string;
    salary?: string;
  };
  jobId: string;
  candidateId: string;
  matchScore: number;
  appliedAt?: string;
}

export interface Notification {
  id: string;
  data: {
    title: string;
    message: string;
    type: string;
    url?: string;
  };
  read_at?: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  candidateId: string;
  recruiterId: string;
  jobId: string;
  title: string;
  messages: Message[];
}

interface AppState {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  applications: Application[];
  notifications: Notification[];
  chatRooms: ChatRoom[];
}

/* =========================
   CONTEXT TYPE
========================= */

interface AppContextType {
  state: AppState;
  isLoading: boolean;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  showChatbot: boolean;
  setShowChatbot: (show: boolean) => void;
  register: (userData: any) => Promise<any>;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  saveWorkerProfile: (profileData: any) => Promise<any>;
  removeWorkerCv: () => Promise<{ success: boolean; error?: string }>;
  saveCompanyProfile: (profileData: any) => Promise<any>;
  addExperience: (data: Omit<WorkerExperience, "id">) => Promise<{ success: boolean; error?: string }>;
  updateExperience: (id: number, data: Omit<WorkerExperience, "id">) => Promise<{ success: boolean; error?: string }>;
  deleteExperience: (id: number) => Promise<{ success: boolean; error?: string }>;
  addEducation: (data: Omit<WorkerEducation, "id">) => Promise<{ success: boolean; error?: string }>;
  updateEducation: (id: number, data: Omit<WorkerEducation, "id">) => Promise<{ success: boolean; error?: string }>;
  deleteEducation: (id: number) => Promise<{ success: boolean; error?: string }>;
  createJob: (jobData: any) => Promise<{ success: boolean; error?: string }>;
  updateJob: (id: string, jobData: any) => Promise<{ success: boolean; error?: string }>;
  updateJobStatus: (id: string, status: "Draft" | "Published" | "Closed") => Promise<{ success: boolean; error?: string }>;
  deleteJob: (id: string) => Promise<void>;
  applyForJob: (jobId: string) => Promise<any>;
  withdrawApplication: (appId: string) => Promise<{ success: boolean; error?: string }>;
  fetchCompanyApplications: (force?: boolean) => Promise<Application[]>;
  fetchWorkerApplications: (force?: boolean) => Promise<Application[]>;
  fetchCvFeedback: (refresh?: boolean) => Promise<string | null>;
  cachedCvFeedback: string | null;
  updateApplicationStatus: (
    appId: string,
    status: string,
    schedule?: {
      interview_date?: string;
      interview_time?: string;
      interview_notes?: string;
    },
  ) => Promise<void>;
  updateApplicationStatusBulk: (appIds: string[], status: string) => Promise<void>;
  createChatRoom: (
    candidateId: string,
    recruiterId: string,
    jobId: string,
    title: string,
  ) => ChatRoom;
  sendChatMessage: (roomId: string, senderId: string, text: string) => void;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

/* =========================
   CONTEXT & HELPERS
========================= */

const AppContext = createContext<AppContextType | undefined>(undefined);

export function computeProfileCompleteness(user?: User | null): number {
  if (!user) return 0;

  if (user.role === "Company") {
    const checks = [
      Boolean(user.name),
      Boolean(user.companyName),
      Boolean(user.phone),
      Boolean(user.companyWebsite),
      Boolean(user.teamSize),
      Boolean(user.logoUrl),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }

  const checks = [
    Boolean(user.name),
    Boolean(user.phone),
    Boolean(user.city),
    Boolean(user.bio),
    Boolean(user.cvFileName),
    (user.skills?.length || 0) > 0,
    (user.experiences?.length || 0) > 0,
    (user.educations?.length || 0) > 0,
    Boolean(user.linkedinUrl || user.portfolioUrl),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function extractCompanyName(rawJob: any): string {
  if (!rawJob) return "Unknown Company";
  return (
    rawJob?.company_profile?.company_name ||
    rawJob?.companyProfile?.company_name ||
    rawJob?.company?.name ||
    rawJob?.company ||
    "Unknown Company"
  );
}

function mapJob(job: any): Job {
  return {
    id: String(job.id),
    recruiterId: String(
      job.companyProfile?.user_id ||
        job.company_profile?.user_id ||
        job.company_profiles_id ||
        job.company_profile_id ||
        job.user_id ||
        "",
    ),
    title: job.job_title || "Untitled Job",
    category: job.kategori || job.category || "",
    company:
      job.companyProfile?.company_name ||
      job.company_profile?.company_name ||
      "Company",
    location: job.location || "Remote",
    salary: String(job.salary ?? 0),
    type: job.job_type || "Full-time",
    experienceLevel: job.experience_level || "Fresh Graduate",
    description: job.job_description || "",
    skills: (job.skills || []).map((skill: any) =>
      typeof skill === "string" ? skill : skill.skill_name,
    ),
    requirements: (job.requirements || []).map((req: any) =>
      typeof req === "string" ? req : req.requirement_text,
    ),
    createdAt: job.created_at || new Date().toISOString(),
    status: job.status || "Published",
  };
}

function mapUserWithProfiles(
  rawUser: any,
  workerProfile?: any,
  companyProfile?: any,
): User {
  const base: User = {
    id: String(rawUser.id),
    email: rawUser.email || "",
    username: rawUser.username || "",
    role: rawUser.role || null,
    name: rawUser.username || "",
    emailNotifications: rawUser.email_notifications ?? true,
    pushNotifications: rawUser.push_notifications ?? true,
    publicProfile: rawUser.public_profile ?? true,
  };

  if (workerProfile) {
    return {
      ...base,
      name: workerProfile.full_name ?? base.name,
      username: workerProfile.username ?? base.username,
      phone: workerProfile.phone_number ?? base.phone,
      dateOfBirth: workerProfile.date_of_birth ?? "",
      gender: workerProfile.gender ?? "",
      city: workerProfile.city ?? "",
      country: workerProfile.country ?? "",
      bio: workerProfile.bio ?? base.bio,
      linkedinUrl: workerProfile.linkedin_profile ?? base.linkedinUrl,
      portfolioUrl: workerProfile.portofolio_url ?? base.portfolioUrl,
      avatarUrl: workerProfile.profile_photo ?? workerProfile.avatar ?? base.avatarUrl,
      cvFileName: workerProfile.cv_file ?? workerProfile.cv ?? base.cvFileName,
      aiRecommendation: workerProfile.rekomendasi_utama ?? undefined,
      aiConfidence: workerProfile.model_confidence ?? undefined,
      aiMaeScore: workerProfile.mae_score ?? undefined,
      aiSkillsCount: workerProfile.skills_ditemukan ?? undefined,
      skills:
        workerProfile.worker_skills
          ?.map((ws: any) => ws.skill?.skill_name)
          .filter(Boolean) ?? [],
      experiences: workerProfile.worker_experiences ?? [],
      educations: workerProfile.worker_educations ?? [],
    };
  }

  if (companyProfile) {
    return {
      ...base,
      name: companyProfile.pic_name ?? base.name,
      username: companyProfile.username ?? base.username,
      phone: companyProfile.phone_number ?? base.phone,
      companyName: companyProfile.company_name ?? base.companyName,
      companyWebsite: companyProfile.company_website ?? base.companyWebsite,
      teamSize: companyProfile.company_size ? String(companyProfile.company_size) : "",
      logoUrl: companyProfile.logo ?? undefined,
    };
  }

  return base;
}

function mapApplication(app: any): Application {
  const rawJob = app.job || app.jobPost || app.job_post || null;
  const rawWorker =
    app.workerProfile ||
    app.worker_profile ||
    app.worker ||
    app.user ||
    app.candidate ||
    null;

  const job = {
    id: String(rawJob?.id || app.job_id || app.jobId || ""),
    job_title: rawJob?.job_title || rawJob?.title || rawJob?.name || "Untitled Job",
    category: rawJob?.kategori || rawJob?.category || "",
    company: extractCompanyName(rawJob),
    location: rawJob?.location || "",
    type: rawJob?.job_type || "",
    salary: rawJob?.salary ? String(rawJob.salary) : "",
  };

  const workerProfile: ApplicationWorkerProfile | undefined = rawWorker
    ? {
        id: String(rawWorker?.id || app.worker_profile_id || ""),
        full_name:
          rawWorker?.full_name ||
          rawWorker?.name ||
          rawWorker?.fullName ||
          rawWorker?.user?.name ||
          rawWorker?.user?.username ||
          "",
        username: rawWorker?.username || rawWorker?.user?.username || "",
        email: rawWorker?.user?.email || rawWorker?.email || "",
        phone_number: rawWorker?.phone_number || "",
        city: rawWorker?.city || rawWorker?.address || "",
        country: rawWorker?.country || "",
        bio: rawWorker?.bio || "",
        cv:
          rawWorker?.cv_file ||
          rawWorker?.cv ||
          app.cv_snapshot ||
          rawWorker?.resume ||
          "",
        profile_photo:
          rawWorker?.profile_photo ||
          rawWorker?.avatar ||
          rawWorker?.photo ||
          "",
        linkedin_profile: rawWorker?.linkedin_profile || "",
        portofolio_url: rawWorker?.portofolio_url || "",
        skills:
          rawWorker?.skills?.map((s: any) =>
            typeof s === "string" ? s : s.skill_name || s.name || "",
          ) ||
          rawWorker?.worker_skills
            ?.map((ws: any) => ws.skill?.skill_name || "")
            .filter(Boolean) ||
          [],
        experiences: rawWorker?.worker_experiences || [],
        educations: rawWorker?.worker_educations || [],
      }
    : undefined;

  return {
    id: String(app.id),
    status: app.status || "Applied",
    applied_at: app.applied_at || app.created_at,
    appliedAt: app.applied_at || app.created_at,
    reviewed_at: app.reviewed_at || undefined,
    interviewDate: app.interview_date || undefined,
    interviewTime: app.interview_time || undefined,
    interviewNotes: app.interview_notes || undefined,
    job,
    jobId: job.id,
    candidateId: String(
      rawWorker?.id || app.worker_profile_id || app.user_id || "",
    ),
    matchScore: (() => {
      if (app.matching_score != null) return Number(app.matching_score);
      if (app.match_score != null) return Number(app.match_score);
      if (rawWorker?.model_confidence != null) {
        const conf = String(rawWorker.model_confidence).replace("%", "").trim();
        const num = parseFloat(conf);
        if (!isNaN(num)) {
          return num <= 1 && num > 0 ? Math.round(num * 100) : Math.round(num);
        }
      }
      return 0;
    })(),
    ...(workerProfile ? { workerProfile } : {}),
  };
}

/* =========================
   PROVIDER
========================= */

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    users: [],
    jobs: [],
    applications: [],
    notifications: [],
    chatRooms: [],
  });

  const [userRole, setUserRole] = useState<UserRole>(null);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });
  const [showChatbot, setShowChatbot] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [cvFeedbackCache, setCvFeedbackCache] = useState<{
    cvKey: string;
    content: string;
  } | null>(null);
  const lastApplicationsFetchRef = useRef<number>(0);

  const applyBootstrapPayload = (data: any): User => {
    const mappedUser = mapUserWithProfiles(
      data.user,
      data.worker_profile,
      data.company_profile,
    );
    const mappedJobs = (data.jobs || []).map(mapJob);
    const mappedApps = (data.applications || []).map(mapApplication);
    const notifications = data.notifications || [];

    lastApplicationsFetchRef.current = Date.now();
    setUserRole(mappedUser.role);
    setState((prev) => ({
      ...prev,
      currentUser: mappedUser,
      jobs: mappedJobs,
      applications: mappedApps,
      notifications,
    }));

    return mappedUser;
  };

  const loadBootstrap = async (): Promise<User | null> => {
    try {
      const response = await api.get("/bootstrap");
      return applyBootstrapPayload(response.data);
    } catch (error) {
      console.error("Bootstrap error:", error);
      return null;
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await api.get("/jobs");
      const mappedJobs = (response.data.data || []).map(mapJob);
      setState((prev) => ({ ...prev, jobs: mappedJobs }));
    } catch (error) {
      console.error("fetchJobs error:", error);
    }
  };

  const fetchCvFeedback = async (refresh = false): Promise<string | null> => {
    const cvKey = state.currentUser?.cvFileName || "";
    if (!refresh && cvKey && cvFeedbackCache?.cvKey === cvKey) {
      return cvFeedbackCache.content;
    }

    const response = await api.get("/worker-profile/cv-feedback", {
      params: refresh ? { refresh: 1 } : undefined,
    });
    if (response.data.status) {
      if (cvKey) {
        setCvFeedbackCache({ cvKey, content: response.data.data });
      }
      return response.data.data;
    }
    throw new Error(response.data.message || "Failed to get CV feedback");
  };

  const fetchWorkerApplications = async (force = false): Promise<Application[]> => {
    const isFresh =
      !force &&
      lastApplicationsFetchRef.current > 0 &&
      Date.now() - lastApplicationsFetchRef.current < 30000;
    if (isFresh) {
      return state.applications;
    }

    try {
      const response = await api.get("/worker/applications");
      const rawApps: any[] = response.data.applications || response.data.data || [];
      const mappedApplications = rawApps.map(mapApplication);
      lastApplicationsFetchRef.current = Date.now();
      setState((prev) => ({ ...prev, applications: mappedApplications }));
      return mappedApplications;
    } catch (error: any) {
      console.error(
        "fetchWorkerApplications error:",
        error.response?.data ?? error.message,
      );
      return state.applications;
    }
  };

  const fetchCompanyApplications = async (force = false): Promise<Application[]> => {
    const isFresh =
      !force &&
      lastApplicationsFetchRef.current > 0 &&
      Date.now() - lastApplicationsFetchRef.current < 30000;
    if (isFresh) {
      return state.applications;
    }

    try {
      const response = await api.get("/company/applications");
      const rawApps: any[] = response.data.applications || response.data.data || [];
      const mappedApplications = rawApps.map(mapApplication);
      lastApplicationsFetchRef.current = Date.now();
      setState((prev) => ({ ...prev, applications: mappedApplications }));
      return mappedApplications;
    } catch (error: any) {
      console.error(
        "fetchCompanyApplications error:",
        error.response?.data ?? error.message,
      );
      return state.applications;
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    loadBootstrap().finally(() => {
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkMode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkMode", "false");
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  /* =========================
     AUTH
  ========================= */

  const register = async (userData: any) => {
    try {
      const response = await api.post("/users/new", userData);
      const user = response.data.user || response.data.data;
      const token = response.data.token;

      if (token) {
        localStorage.setItem("token", token);
        if (response.data.bootstrap) {
          applyBootstrapPayload(response.data.bootstrap);
        } else if (user) {
          const fallbackUser = mapUserWithProfiles(
            user,
            user.worker_profile,
            user.company_profile,
          );
          setUserRole(fallbackUser.role);
          setState((prev) => ({ ...prev, currentUser: fallbackUser }));
          void loadBootstrap();
        } else {
          await loadBootstrap();
        }
      }

      return { success: true, user, role: user?.role };
    } catch (error: any) {
      return {
        success: false,
        error:
          error.response?.data?.message ||
          Object.values(error.response?.data?.errors || {})?.flat()?.[0] ||
          "Registration failed",
      };
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post("/login", { email, password });
      const { user, token } = response.data;

      localStorage.setItem("token", token);
      const mapped = response.data.bootstrap
        ? applyBootstrapPayload(response.data.bootstrap)
        : await loadBootstrap();

      return { success: true, role: mapped?.role || user.role };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = () => {
    api.post("/logout").catch(() => {});
    localStorage.removeItem("token");
    localStorage.removeItem("editingDraft");
    lastApplicationsFetchRef.current = 0;
    setCvFeedbackCache(null);
    setUserRole(null);
    setState((prev) => ({
      ...prev,
      currentUser: null,
      jobs: [],
      applications: [],
      notifications: [],
    }));
  };

  /* =========================
     PROFILES
  ========================= */

  const updateProfile = (updates: Partial<User>) => {
    setState((prev) => ({
      ...prev,
      currentUser: prev.currentUser
        ? { ...prev.currentUser, ...updates }
        : null,
    }));
  };

  const buildFormData = (data: Record<string, any>): FormData => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      const value = data[key];
      if (value === null || value === undefined || value === "") return;
      if (typeof value === "boolean") {
        formData.append(key, value ? "1" : "0");
      } else {
        formData.append(key, value);
      }
    });
    return formData;
  };

  const saveWorkerProfile = async (profileData: any) => {
    try {
      const response = await api.post(
        "/worker-profile",
        buildFormData(profileData),
      );

      const profile = response.data.data;
      const updatedUser = response.data.user;

      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              email: updatedUser?.email ?? prev.currentUser.email,
              emailNotifications:
                updatedUser?.email_notifications ??
                prev.currentUser.emailNotifications,
              pushNotifications:
                updatedUser?.push_notifications ??
                prev.currentUser.pushNotifications,
              publicProfile:
                updatedUser?.public_profile ?? prev.currentUser.publicProfile,
              name: profile.full_name ?? prev.currentUser.name,
              username: profile.username ?? prev.currentUser.username,
              phone: profile.phone_number ?? prev.currentUser.phone,
              dateOfBirth: profile.date_of_birth ?? prev.currentUser.dateOfBirth,
              gender: profile.gender ?? prev.currentUser.gender,
              city: profile.city ?? prev.currentUser.city,
              country: profile.country ?? prev.currentUser.country,
              bio: profile.bio ?? prev.currentUser.bio,
              linkedinUrl: profile.linkedin_profile ?? prev.currentUser.linkedinUrl,
              portfolioUrl: profile.portofolio_url ?? prev.currentUser.portfolioUrl,
              avatarUrl:
                profile.profile_photo ??
                profile.avatar ??
                prev.currentUser.avatarUrl,
              cvFileName:
                profile.cv_file ?? profile.cv ?? prev.currentUser.cvFileName,
              aiRecommendation:
                profile.rekomendasi_utama ?? prev.currentUser.aiRecommendation,
              aiConfidence:
                profile.model_confidence ?? prev.currentUser.aiConfidence,
              aiMaeScore: profile.mae_score ?? prev.currentUser.aiMaeScore,
              aiSkillsCount:
                profile.skills_ditemukan ?? prev.currentUser.aiSkillsCount,
              skills:
                profile.worker_skills
                  ?.map((ws: any) => ws.skill?.skill_name)
                  .filter(Boolean) || [],
              experiences:
                profile.worker_experiences ?? prev.currentUser.experiences ?? [],
              educations:
                profile.worker_educations ?? prev.currentUser.educations ?? [],
            }
          : null,
      }));

      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      console.error(
        "saveWorkerProfile error:",
        error.response?.data ?? error.message,
      );
      return {
        success: false,
        error: error.response?.data?.message ?? "Failed to save profile",
      };
    }
  };

  const removeWorkerCv = async () => {
    try {
      const response = await api.delete("/worker/cv");
      const profile = response.data.data;
      setCvFeedbackCache(null);
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              cvFileName: undefined,
              aiRecommendation: undefined,
              aiConfidence: undefined,
              aiMaeScore: undefined,
              aiSkillsCount: undefined,
              skills:
                profile?.worker_skills
                  ?.map((ws: any) => ws.skill?.skill_name)
                  .filter(Boolean) ?? prev.currentUser.skills,
            }
          : null,
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to remove CV",
      };
    }
  };

  const saveCompanyProfile = async (profileData: any) => {
    try {
      const response = await api.post(
        "/company-profile",
        buildFormData(profileData),
      );

      const profile = response.data.data;
      const updatedUser = response.data.user;

      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              email: updatedUser?.email ?? prev.currentUser.email,
              emailNotifications:
                updatedUser?.email_notifications ??
                prev.currentUser.emailNotifications,
              pushNotifications:
                updatedUser?.push_notifications ??
                prev.currentUser.pushNotifications,
              name: profile.pic_name ?? prev.currentUser.name,
              username: profile.username ?? prev.currentUser.username,
              phone: profile.phone_number ?? prev.currentUser.phone,
              companyName: profile.company_name ?? prev.currentUser.companyName,
              companyWebsite:
                profile.company_website ?? prev.currentUser.companyWebsite,
              teamSize: profile.company_size
                ? String(profile.company_size)
                : "",
              logoUrl: profile.logo ?? prev.currentUser.logoUrl,
            }
          : null,
      }));

      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      console.error(
        "saveCompanyProfile error:",
        error.response?.data ?? error.message,
      );
      return {
        success: false,
        error: error.response?.data?.message ?? "Failed to save profile",
      };
    }
  };

  /* =========================
     EXPERIENCES & EDUCATIONS
  ========================= */

  const addExperience = async (data: Omit<WorkerExperience, "id">) => {
    try {
      const res = await api.post("/worker/experiences", data);
      const item: WorkerExperience = res.data.data;
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              experiences: [item, ...(prev.currentUser.experiences || [])],
            }
          : null,
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to add experience",
      };
    }
  };

  const updateExperience = async (
    id: number,
    data: Omit<WorkerExperience, "id">,
  ) => {
    try {
      const res = await api.put(`/worker/experiences/${id}`, data);
      const updated: WorkerExperience = res.data.data;
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              experiences: (prev.currentUser.experiences || []).map((e) =>
                e.id === id ? updated : e,
              ),
            }
          : null,
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update experience",
      };
    }
  };

  const deleteExperience = async (id: number) => {
    try {
      await api.delete(`/worker/experiences/${id}`);
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              experiences: (prev.currentUser.experiences || []).filter(
                (e) => e.id !== id,
              ),
            }
          : null,
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to delete experience",
      };
    }
  };

  const addEducation = async (data: Omit<WorkerEducation, "id">) => {
    try {
      const res = await api.post("/worker/educations", data);
      const item: WorkerEducation = res.data.data;
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              educations: [item, ...(prev.currentUser.educations || [])],
            }
          : null,
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to add education",
      };
    }
  };

  const updateEducation = async (
    id: number,
    data: Omit<WorkerEducation, "id">,
  ) => {
    try {
      const res = await api.put(`/worker/educations/${id}`, data);
      const updated: WorkerEducation = res.data.data;
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              educations: (prev.currentUser.educations || []).map((e) =>
                e.id === id ? updated : e,
              ),
            }
          : null,
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update education",
      };
    }
  };

  const deleteEducation = async (id: number) => {
    try {
      await api.delete(`/worker/educations/${id}`);
      setState((prev) => ({
        ...prev,
        currentUser: prev.currentUser
          ? {
              ...prev.currentUser,
              educations: (prev.currentUser.educations || []).filter(
                (e) => e.id !== id,
              ),
            }
          : null,
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to delete education",
      };
    }
  };

  /* =========================
     JOBS
  ========================= */

  const createJob = async (jobData: any) => {
    try {
      const payload = {
        job_title: jobData.title || "",
        kategori: jobData.category || "Business Analyst",
        location: jobData.location || "",
        job_type: jobData.type || "Full-time",
        experience_level: jobData.experienceLevel || "Entry Level",
        salary: Number(jobData.salary) || 0,
        job_description: jobData.description || "",
        status: jobData.status || "Draft",
        skills: jobData.skills || [],
        requirements: jobData.requirements || [],
      };

      const response = await api.post("/jobs/new", payload);
      const mapped = mapJob(response.data.data);

      setState((prev) => ({
        ...prev,
        jobs: [mapped, ...prev.jobs],
      }));

      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      console.error("createJob error:", error.response?.data ?? error.message);
      return {
        success: false,
        error: error.response?.data?.message || "Failed to create job",
      };
    }
  };

  const updateJob = async (id: string, jobData: any) => {
    try {
      const payload = {
        job_title: jobData.title || "",
        kategori: jobData.category || "Business Analyst",
        location: jobData.location || "",
        job_type: jobData.type || "Full-time",
        experience_level: jobData.experienceLevel || "Entry Level",
        salary: Number(jobData.salary) || 0,
        job_description: jobData.description || "",
        status: jobData.status || "Draft",
        skills: jobData.skills || [],
        requirements: jobData.requirements || [],
      };

      const response = await api.put(`/jobs/${id}`, payload);
      const mapped = mapJob(response.data.data);

      setState((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === String(id) ? mapped : j)),
      }));

      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      console.error("updateJob error:", error.response?.data ?? error.message);
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update job",
      };
    }
  };

  const updateJobStatus = async (
    id: string,
    status: "Draft" | "Published" | "Closed",
  ) => {
    try {
      const response = await api.patch(`/jobs/${id}/status`, { status });
      const mapped = mapJob(response.data.data);
      setState((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === String(id) ? mapped : j)),
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update job status",
      };
    }
  };

  const deleteJob = async (id: string) => {
    try {
      await api.delete(`/jobs/${id}`);
      setState((prev) => ({
        ...prev,
        jobs: prev.jobs.filter((job) => job.id !== String(id)),
      }));
    } catch (error) {
      console.error("deleteJob error:", error);
    }
  };

  /* =========================
     APPLICATIONS
  ========================= */

  const applyForJob = async (jobId: string) => {
    try {
      const response = await api.post(`/jobs/${jobId}/apply`);
      const mapped = mapApplication(response.data.data);

      setState((prev) => ({
        ...prev,
        applications: [mapped, ...prev.applications],
      }));

      return {
        success: true,
        data: mapped,
        message: response.data.message,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to apply",
      };
    }
  };

  const withdrawApplication = async (appId: string) => {
    try {
      await api.put(`/applications/${appId}/withdraw`);
      setState((prev) => ({
        ...prev,
        applications: prev.applications.filter((a) => a.id !== String(appId)),
      }));
      if (profileData?.cv) {
        setCvFeedbackCache(null);
      }

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to cancel application",
      };
    }
  };

  const updateApplicationStatus = async (
    appId: string,
    status: string,
    schedule?: {
      interview_date?: string;
      interview_time?: string;
      interview_notes?: string;
    },
  ) => {
    const previousApps = state.applications;
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        app.id === String(appId)
          ? {
              ...app,
              status,
              ...(schedule?.interview_date
                ? { interviewDate: schedule.interview_date }
                : {}),
              ...(schedule?.interview_time
                ? { interviewTime: schedule.interview_time }
                : {}),
              ...(schedule?.interview_notes
                ? { interviewNotes: schedule.interview_notes }
                : {}),
            }
          : app,
      ),
    }));

    try {
      const hasSchedule =
        schedule &&
        (schedule.interview_date ||
          schedule.interview_time ||
          schedule.interview_notes);

      if (hasSchedule) {
        await api.put(`/applications/${appId}/status`, {
          status,
          ...schedule,
        });
        return;
      }

      const endpointMap: Record<string, string> = {
        Screening: `/applications/${appId}/status/screening`,
        Rejected: `/applications/${appId}/status/remove`,
        Hired: `/applications/${appId}/status/hire`,
      };

      const endpoint = endpointMap[status];
      if (endpoint) {
        await api.put(endpoint);
      } else {
        await api.put(`/applications/${appId}/status`, { status });
      }
    } catch (error: any) {
      console.error(
        "updateApplicationStatus error:",
        error.response?.data ?? error.message,
      );
      setState((prev) => ({ ...prev, applications: previousApps }));
    }
  };

  const updateApplicationStatusBulk = async (
    appIds: string[],
    status: string,
  ) => {
    if (appIds.length === 0) return;
    const previousApps = state.applications;

    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((app) =>
        appIds.includes(app.id) ? { ...app, status } : app,
      ),
    }));

    try {
      await api.put("/applications/bulk-status", {
        app_ids: appIds.map((id) => Number(id)),
        status,
      });
    } catch (error: any) {
      console.error(
        "Bulk update error:",
        error.response?.data ?? error.message,
      );
      setState((prev) => ({ ...prev, applications: previousApps }));
    }
  };

  /* =========================
     CHAT & NOTIFICATIONS
  ========================= */

  const createChatRoom = (
    candidateId: string,
    recruiterId: string,
    jobId: string,
    title: string,
  ): ChatRoom => ({
    id: crypto.randomUUID(),
    candidateId,
    recruiterId,
    jobId,
    title,
    messages: [],
  });

  const sendChatMessage = (roomId: string, senderId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      chatRooms: prev.chatRooms.map((room) =>
        room.id !== roomId
          ? room
          : {
              ...room,
              messages: [
                ...room.messages,
                {
                  id: crypto.randomUUID(),
                  roomId,
                  senderId,
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            },
      ),
    }));
  };

  const markNotificationRead = async (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId
          ? { ...n, read_at: new Date().toISOString() }
          : n,
      ),
    }));
    api.post(`/notifications/${notificationId}/read`).catch(() => {});
  };

  const markAllNotificationsRead = async () => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({
        ...n,
        read_at: n.read_at || now,
      })),
    }));
    api.post("/notifications/mark-all").catch(() => {});
  };

  return (
    <AppContext.Provider
      value={{
        state,
        isLoading,
        userRole,
        setUserRole,
        darkMode,
        toggleDarkMode,
        showChatbot,
        setShowChatbot,
        register,
        login,
        logout,
        updateProfile,
        saveWorkerProfile,
        removeWorkerCv,
        saveCompanyProfile,
        addExperience,
        updateExperience,
        deleteExperience,
        addEducation,
        updateEducation,
        deleteEducation,
        createJob,
        updateJob,
        updateJobStatus,
        deleteJob,
        applyForJob,
        withdrawApplication,
        fetchCompanyApplications,
        fetchWorkerApplications,
        fetchCvFeedback,
        cachedCvFeedback:
          cvFeedbackCache &&
          cvFeedbackCache.cvKey === (state.currentUser?.cvFileName || "")
            ? cvFeedbackCache.content
            : null,
        updateApplicationStatus,
        updateApplicationStatusBulk,
        createChatRoom,
        sendChatMessage,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/* =========================
   HOOK
========================= */

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}

export default AppProvider;
