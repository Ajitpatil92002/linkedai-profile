export interface Experience {
  id: string;
  company: string;
  role: string;
  duration: string;
  description: string; // Raw input
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  year: string;
}

export interface OptimizedExperience {
  company: string;
  role: string;
  duration: string;
  optimizedDescription: string; // AI Output
}

export interface UserProfile {
  fullName: string;
  currentRole: string;
  targetRole: string; // Optional target role for pivoting
  rawHeadline: string; // "Looking for work"
  rawAbout: string; // "I am a developer..."
  experiences: Experience[];
  education: Education[];
  skills: string[]; // User provided tags
}

export interface AIResponse {
  headline: string;
  about: string;
  experiences: OptimizedExperience[];
  suggestedSkills: string[];
  analysis: string; // A brief critique of the profile
}

export enum AppState {
  EDITING = 'EDITING',
  GENERATING = 'GENERATING',
  REVIEW = 'REVIEW',
}
