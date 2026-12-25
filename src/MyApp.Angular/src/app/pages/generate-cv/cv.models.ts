export interface ExperienceItem {
  title: string;
  organization: string;
  period: string;
  highlights: string[];
}

export interface EducationItem {
  qualification: string;
  institution: string;
  period: string;
}

export interface AdditionalSection {
  heading: string;
  items: string[];
}

export interface CvContent {
  fullName: string;
  headline: string;
  contact: string[];
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  education: EducationItem[];
  additional: AdditionalSection[];
  gaps: string[];
}

export interface GeneratedCv {
  jobId: number;
  jobTitle: string;
  company: string;
  generator: 'mock' | 'claude';
  cv: CvContent;
}
