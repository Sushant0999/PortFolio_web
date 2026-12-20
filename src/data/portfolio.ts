import profileData from '../content/profile.json';
import skillsData from '../content/skills.json';
import tenuresData from '../content/experience/tenures.json';

export type ProjectCategory = 'signal' | 'decision' | 'system' | 'trust';

export interface ProjectEnrichment {
  title?: string;
  shortDescription?: string;
  category: ProjectCategory;
  featured: boolean;
  body?: string;
}

export interface Skill {
  name: string;
  category: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  period: string;
  duration: string;
  employmentType: string;
  summary: string;
}

export const PROFILE = profileData;
export const SKILLS: Skill[] = skillsData;
export const EXPERIENCE: ExperienceEntry[] = tenuresData;
