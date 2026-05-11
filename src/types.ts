export type Topic = 'Road Signs' | 'Priority Rules' | 'Penalties' | 'Vehicle Equipment' | 'First Aid' | 'General Rules';

export type ExamMode = 'standard' | 'marathon' | 'bilet' | 'topic';

export interface ExamConfig {
  mode: ExamMode;
  questionCount: number;
  topic?: Topic;
  biletId?: number;
}

export interface Question {
  id: string;
  text: string;
  imageUrl?: string;
  options: string[];
  correctOptionIndex: number;
  topic: Topic;
  explanation: string;
}

export interface UserProgress {
  uid: string;
  readinessScore: number; // 0-100
  weakTopics: Topic[];
  testHistory: TestResult[];
  dailyGoalReached: boolean;
}

export interface TestResult {
  id: string;
  date: string;
  score: number;
  totalQuestions: number;
  topicBreakdown: Record<Topic, number>; // Topic -> % correct
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  subscriptionStatus: 'none' | 'active';
  subscriptionExpiry?: string;
}
