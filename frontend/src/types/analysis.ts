export interface WorkExperience {
  company: string | null;
  title: string | null;
  start_date: string | null;
  end_date: string | null;
  responsibilities: string[] | null;
}

export interface Education {
  institution: string | null;
  degree: string | null;
  graduation_year: string | null;
}

export interface CandidateProfile {
  name: string | null;
  email: string | null;
  phone: string | null;
  skills: string[] | null;
  experience: WorkExperience[] | null;
  education: Education[] | null;
}

export interface ATSAnalysis {
  ats_score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

export interface SkillGapAnalysis {
  matching_skills: string[];
  missing_skills: string[];
  learning_priority: string[];
  overall_gap_assessment: string;
}

export interface ImprovedBullet {
  original: string;
  improved: string;
}

export interface ResumeImprovement {
  improved_bullets: ImprovedBullet[];
  overall_feedback: string[];
}

export interface RankedInternship {
  title: string;
  company: string;
  score: number;
  matching_skills: string[];
  application_link: string;
}

export interface AnalysisResponse {
  profile: CandidateProfile;
  analysis: ATSAnalysis;
  gap_analysis: SkillGapAnalysis;
  improvement: ResumeImprovement;
  ranked_jobs: RankedInternship[];
  search_query: string;
  raw_text: string;
  warnings?: string[];
  is_demo?: boolean;
}

export type PipelineStageId =
  | "extract"
  | "parse"
  | "ats"
  | "skill_gap"
  | "improve"
  | "internships";

export interface PipelineStreamEvent {
  type: "stage" | "result" | "error";
  stage?: PipelineStageId;
  status?: "running" | "done" | "skipped";
  message?: string;
  data?: AnalysisResponse;
}
