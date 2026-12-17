// Type definitions for SmartHire

export type UserRole = 'graduate' | 'company';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  salaryRange: string;
  description: string;
  requirements: string[];
  skills: string[];
  experienceLevel: 'Entry Level' | 'Mid Level' | 'Senior Level';
  postedDate: string;
  matchPercentage?: number;
  matchedSkills?: string[];
  missingSkills?: string[];
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  title: string;
  location: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  matchPercentage?: number;
  strengths?: string[];
  weaknesses?: string[];
  cvUrl?: string;
  status?: ApplicationStatus;
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  graduationYear: string;
  gpa?: string;
}

export interface Experience {
  company: string;
  position: string;
  duration: string;
  description: string;
}

export type ApplicationStatus = 'Applied' | 'Screening' | 'Interview' | 'Rejected' | 'Accepted' | 'Hired';

export interface Application {
  id: string;
  jobId: string;
  candidateId?: string;
  job?: Job;
  candidate?: Candidate;
  status: ApplicationStatus;
  appliedDate: string;
  notes?: string;
}

export interface SkillGap {
  skill: string;
  importance: 'High' | 'Medium' | 'Low';
  suggestedCourses: string[];
}

export interface CareerPath {
  title: string;
  description: string;
  requiredSkills: string[];
  matchPercentage: number;
  averageSalary: string;
}

export interface Notification {
  id: string;
  type: 'job_match' | 'application_update' | 'interview' | 'message';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}
