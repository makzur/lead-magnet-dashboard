
export type ViewState = 'onboarding' | 'assessment' | 'analyzing' | 'dashboard';

export interface User {
  name: string;
  email: string;
  company?: string;
  password?: string;
}

export interface QuestionOption {
  label: string;
  value: number; // Used for scoring/chart
  metadata?: string; // Extra context
}

export type QuestionType = 'single-choice' | 'binary' | 'text';

export interface Question {
  id: number;
  category: string;
  text: string;
  type: QuestionType;
  options?: QuestionOption[]; // For single-choice
  placeholder?: string; // For text inputs
}

export interface Answers {
  [questionId: number]: number | string; // Maps Question ID to selected Value
}

export interface Resource {
  id: string | number;
  title: string;
  type: 'video' | 'pdf' | 'doc';
  description: string;
  url?: string;
  thumbnail?: string; // For videos
  duration?: string; // For videos
  tags?: string[];
}

export interface ActionPlanItem {
  id: number;
  category: string;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  actionStep: string;
  score?: number;
}

export interface ChartDataPoint {
  subject: string;
  score: number;
  fullMark: number;
}

export interface AnalysisResult {
  money_lost?: string;
  time_wasted?: string;
  recommendation?: string;
  efficiency_score?: number;
  burnout_score?: number;
  resources?: Resource[];
  action_plan?: ActionPlanItem[];
  chart_data?: ChartDataPoint[];
  ai_summary?: string;
}