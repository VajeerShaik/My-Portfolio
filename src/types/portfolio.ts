export interface Profile {
  id: string;
  user_id: string | null;
  is_owner: boolean;
  full_name: string;
  greeting: string;
  headline: string;
  tagline: string;
  subtitle: string;
  short_intro: string;
  about_text: string;
  degree: string;
  specialization: string;
  university: string;
  expected_graduation: string;
  location: string;
  availability_status: string;
  contact_email: string;
  profile_photo_url: string | null;
  updated_at?: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  icon: string;
  custom_icon_url: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type ProjectStatus = "Planning" | "In Progress" | "Completed";

export interface Project {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  technologies: string[];
  github_url: string | null;
  live_demo_url: string | null;
  category: string;
  status: ProjectStatus;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface LearningMilestone {
  id: string;
  topic: string;
  description: string;
  milestone_date: string;
  category: string;
  image_url: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Education {
  id: string;
  degree: string;
  specialization: string | null;
  institution: string;
  start_year: string | null;
  end_year: string;
  status: string;
  description: string | null;
  grade: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issue_date: string;
  file_url: string | null;
  file_type: "image" | "pdf" | "none";
  verification_url: string | null;
  description: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ResumeItem {
  id: string;
  title: string;
  file_name: string;
  file_url: string;
  file_size: number | null;
  is_active: boolean;
  uploaded_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string;
  is_placeholder: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export type CustomSectionLayout = "cards" | "pills" | "timeline";

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  description?: string | null;
  url?: string | null;
  image_url?: string | null;
  icon: string;
  color: string;
}

export interface CustomSection {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string;
  layout: CustomSectionLayout;
  icon: string;
  color: string;
  items: CustomSectionItem[];
  is_published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface PortfolioDataSnapshot {
  profile: Profile;
  skillCategories: SkillCategory[];
  skills: Skill[];
  projects: Project[];
  learningJourney: LearningMilestone[];
  education: Education[];
  certifications: Certification[];
  resumes: ResumeItem[];
  socialLinks: SocialLink[];
  contactMessages: ContactMessage[];
  customSections: CustomSection[];
}
