export type ExamMode = 'standard' | 'marathon' | 'bilet';

export interface ExamConfig {
  mode: ExamMode;
  questionCount: number;
  biletNumber?: number;
}

export interface Question {
  id: string;
  biletNumber: number;
  text: string;
  imageUrl?: string | null;
  options: string[];
  correctOptionIndex: number;
  explanation?: string | null;
}

export interface Bilet {
  number: number;
  title?: string | null;
  description?: string | null;
}

export interface QuestionBank {
  bilets: Bilet[];
  questions: Question[];
}

export interface UserProgress {
  uid: string;
  readinessScore: number; // 0-100
  testHistory: TestResult[];
  dailyGoalReached: boolean;
}

export interface TestResult {
  id: string;
  date: string;
  score: number;
  totalQuestions: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  subscriptionStatus: 'none' | 'active';
  subscriptionExpiry?: string;
}
