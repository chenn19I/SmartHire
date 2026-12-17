// Mock data for SmartHire

import { Job, Candidate, Application, SkillGap, CareerPath, Notification } from './types';

export const mockJobs: Job[] = [
  {
    id: '1',
    title: 'Junior Frontend Developer',
    company: 'TechCorp Solutions',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salaryRange: '$60,000 - $80,000',
    description: 'We are looking for a passionate Junior Frontend Developer to join our team.',
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      '1+ years of experience with React',
      'Strong understanding of JavaScript, HTML, CSS',
      'Familiarity with modern frontend tools'
    ],
    skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git', 'TypeScript'],
    experienceLevel: 'Entry Level',
    postedDate: '2024-04-10',
    matchPercentage: 92,
    matchedSkills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
    missingSkills: ['TypeScript']
  },
  {
    id: '2',
    title: 'Data Analyst',
    company: 'DataWise Analytics',
    location: 'New York, NY',
    type: 'Full-time',
    salaryRange: '$55,000 - $75,000',
    description: 'Join our analytics team to help drive data-driven decisions.',
    requirements: [
      "Bachelor's degree in Statistics, Mathematics, or related field",
      'Proficiency in SQL and Python',
      'Experience with data visualization tools',
      'Strong analytical and problem-solving skills'
    ],
    skills: ['Python', 'SQL', 'Tableau', 'Excel', 'Statistics'],
    experienceLevel: 'Entry Level',
    postedDate: '2024-04-12',
    matchPercentage: 78,
    matchedSkills: ['Python', 'SQL', 'Excel'],
    missingSkills: ['Tableau', 'Statistics']
  },
  {
    id: '3',
    title: 'UX/UI Designer',
    company: 'Creative Studio',
    location: 'Remote',
    type: 'Full-time',
    salaryRange: '$50,000 - $70,000',
    description: 'Create beautiful and intuitive user experiences for our products.',
    requirements: [
      "Bachelor's degree in Design or related field",
      'Portfolio showcasing UX/UI work',
      'Proficiency in Figma and Adobe Creative Suite',
      'Understanding of design principles and user-centered design'
    ],
    skills: ['Figma', 'Adobe XD', 'UI Design', 'UX Research', 'Prototyping'],
    experienceLevel: 'Entry Level',
    postedDate: '2024-04-08',
    matchPercentage: 85,
    matchedSkills: ['Figma', 'UI Design', 'Prototyping'],
    missingSkills: ['Adobe XD', 'UX Research']
  },
  {
    id: '4',
    title: 'Backend Developer',
    company: 'CloudTech Inc',
    location: 'Austin, TX',
    type: 'Full-time',
    salaryRange: '$65,000 - $85,000',
    description: 'Build scalable backend systems and APIs.',
    requirements: [
      "Bachelor's degree in Computer Science",
      'Experience with Node.js and Express',
      'Knowledge of databases (MongoDB, PostgreSQL)',
      'Understanding of RESTful APIs'
    ],
    skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST APIs'],
    experienceLevel: 'Entry Level',
    postedDate: '2024-04-11',
    matchPercentage: 68,
    matchedSkills: ['Node.js', 'MongoDB'],
    missingSkills: ['Express', 'PostgreSQL', 'REST APIs']
  },
  {
    id: '5',
    title: 'Marketing Coordinator',
    company: 'BrandBoost',
    location: 'Los Angeles, CA',
    type: 'Full-time',
    salaryRange: '$45,000 - $60,000',
    description: 'Support marketing campaigns and social media initiatives.',
    requirements: [
      "Bachelor's degree in Marketing or related field",
      'Strong communication skills',
      'Experience with social media platforms',
      'Creative mindset'
    ],
    skills: ['Social Media', 'Content Creation', 'Marketing Analytics', 'SEO'],
    experienceLevel: 'Entry Level',
    postedDate: '2024-04-09',
    matchPercentage: 72,
    matchedSkills: ['Social Media', 'Content Creation'],
    missingSkills: ['Marketing Analytics', 'SEO']
  }
];

export const mockCandidates: Candidate[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    title: 'Frontend Developer',
    location: 'San Francisco, CA',
    skills: ['React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Git', 'Tailwind'],
    education: [{
      institution: 'Stanford University',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      graduationYear: '2024',
      gpa: '3.8'
    }],
    experience: [{
      company: 'Tech Startup',
      position: 'Frontend Intern',
      duration: '6 months',
      description: 'Built responsive web applications using React'
    }],
    matchPercentage: 95,
    strengths: ['Strong React skills', 'Good portfolio', 'Fast learner'],
    weaknesses: ['Limited production experience'],
    status: 'Applied'
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'michael.c@email.com',
    title: 'Full Stack Developer',
    location: 'New York, NY',
    skills: ['React', 'Node.js', 'Python', 'MongoDB', 'JavaScript', 'AWS'],
    education: [{
      institution: 'MIT',
      degree: 'Bachelor of Science',
      field: 'Software Engineering',
      graduationYear: '2024',
      gpa: '3.9'
    }],
    experience: [
      {
        company: 'Innovation Labs',
        position: 'Software Engineer Intern',
        duration: '1 year',
        description: 'Developed full-stack applications'
      }
    ],
    matchPercentage: 88,
    strengths: ['Versatile skill set', 'Strong academic background', 'Team player'],
    weaknesses: ['Needs more frontend specialization'],
    status: 'Screening'
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    email: 'emily.r@email.com',
    title: 'UI/UX Designer',
    location: 'Remote',
    skills: ['Figma', 'Adobe XD', 'Sketch', 'UI Design', 'Prototyping', 'User Research'],
    education: [{
      institution: 'Rhode Island School of Design',
      degree: 'Bachelor of Fine Arts',
      field: 'Graphic Design',
      graduationYear: '2024',
      gpa: '3.7'
    }],
    experience: [{
      company: 'Design Agency',
      position: 'Junior Designer',
      duration: '8 months',
      description: 'Created UI designs for mobile and web applications'
    }],
    matchPercentage: 92,
    strengths: ['Excellent portfolio', 'User-centered approach', 'Creative thinking'],
    weaknesses: ['Limited experience with design systems'],
    status: 'Interview'
  },
  {
    id: '4',
    name: 'David Kim',
    email: 'david.k@email.com',
    title: 'Data Analyst',
    location: 'Chicago, IL',
    skills: ['Python', 'SQL', 'Tableau', 'Excel', 'R', 'Statistics'],
    education: [{
      institution: 'University of Chicago',
      degree: 'Bachelor of Science',
      field: 'Data Science',
      graduationYear: '2024',
      gpa: '3.6'
    }],
    experience: [{
      company: 'Analytics Firm',
      position: 'Data Analyst Intern',
      duration: '6 months',
      description: 'Analyzed customer data and created visualizations'
    }],
    matchPercentage: 85,
    strengths: ['Strong analytical skills', 'Proficient in multiple tools', 'Detail-oriented'],
    weaknesses: ['Needs more business domain knowledge'],
    status: 'Applied'
  },
  {
    id: '5',
    name: 'Jessica Taylor',
    email: 'jessica.t@email.com',
    title: 'Marketing Specialist',
    location: 'Los Angeles, CA',
    skills: ['Social Media', 'Content Marketing', 'SEO', 'Google Analytics', 'Copywriting'],
    education: [{
      institution: 'UCLA',
      degree: 'Bachelor of Arts',
      field: 'Marketing',
      graduationYear: '2024',
      gpa: '3.5'
    }],
    experience: [{
      company: 'Digital Marketing Agency',
      position: 'Marketing Intern',
      duration: '5 months',
      description: 'Managed social media campaigns and content creation'
    }],
    matchPercentage: 80,
    strengths: ['Creative content creator', 'Strong social media presence', 'Data-driven'],
    weaknesses: ['Limited experience with paid advertising'],
    status: 'Screening'
  }
];

export const mockApplications: Application[] = [
  {
    id: '1',
    jobId: '1',
    job: mockJobs[0],
    status: 'Interview',
    appliedDate: '2024-04-12'
  },
  {
    id: '2',
    jobId: '2',
    job: mockJobs[1],
    status: 'Applied',
    appliedDate: '2024-04-13'
  },
  {
    id: '3',
    jobId: '3',
    job: mockJobs[2],
    status: 'Screening',
    appliedDate: '2024-04-10'
  }
];

export const mockSkillGaps: SkillGap[] = [
  {
    skill: 'TypeScript',
    importance: 'High',
    suggestedCourses: ['TypeScript Essential Training', 'Advanced TypeScript Patterns']
  },
  {
    skill: 'Docker',
    importance: 'Medium',
    suggestedCourses: ['Docker for Developers', 'Container Orchestration']
  },
  {
    skill: 'Testing (Jest)',
    importance: 'High',
    suggestedCourses: ['React Testing Library', 'Jest Unit Testing']
  },
  {
    skill: 'System Design',
    importance: 'Medium',
    suggestedCourses: ['System Design Fundamentals', 'Scalable Architecture']
  }
];

export const mockCareerPaths: CareerPath[] = [
  {
    title: 'Senior Frontend Developer',
    description: 'Progress to a senior role with expertise in modern frontend frameworks and architecture',
    requiredSkills: ['React', 'TypeScript', 'System Design', 'Team Leadership', 'Performance Optimization'],
    matchPercentage: 75,
    averageSalary: '$120,000 - $150,000'
  },
  {
    title: 'Full Stack Developer',
    description: 'Expand into backend development for end-to-end application development',
    requiredSkills: ['Node.js', 'Databases', 'APIs', 'DevOps', 'Cloud Services'],
    matchPercentage: 60,
    averageSalary: '$100,000 - $140,000'
  },
  {
    title: 'Frontend Architect',
    description: 'Lead technical decisions and establish frontend standards across teams',
    requiredSkills: ['Advanced React', 'Micro-frontends', 'Performance', 'Mentoring', 'Architecture'],
    matchPercentage: 55,
    averageSalary: '$140,000 - $180,000'
  }
];

export const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'job_match',
    title: 'New Job Match',
    message: 'We found a 92% match for "Junior Frontend Developer" at TechCorp',
    timestamp: '2024-04-15T10:30:00',
    read: false
  },
  {
    id: '2',
    type: 'application_update',
    title: 'Application Update',
    message: 'Your application for UX/UI Designer moved to Interview stage',
    timestamp: '2024-04-15T09:15:00',
    read: false
  },
  {
    id: '3',
    type: 'interview',
    title: 'Interview Scheduled',
    message: 'Interview scheduled for Junior Frontend Developer on Apr 20',
    timestamp: '2024-04-14T16:45:00',
    read: true
  }
];
