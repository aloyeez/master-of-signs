// Progress Tracking Types
// This file defines the data structures for tracking user learning progress

export type CountryCode = 'CZ' | 'AT';
export type QuizType = 'multiple-choice' | 'true-false' | 'flashcards';

export interface QuizResult {
  id: string; // Unique ID for this quiz session
  country: CountryCode;
  quizType: QuizType;
  category: string; // 'Random', 'Warning', 'Prohibition', etc.
  date: string; // ISO date string
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  score: number; // Percentage (0-100)
  timeSpent?: number; // Optional: time in seconds
  signIds: number[]; // IDs of signs included in quiz
}

export interface SignProgress {
  signId: number;
  country: CountryCode;
  timesCorrect: number;
  timesWrong: number;
  lastStudied: string; // ISO date string
  mastered: boolean; // true if consistently answered correctly
}

export interface CategoryStats {
  category: string;
  country: CountryCode;
  totalAttempts: number;
  correctAnswers: number;
  wrongAnswers: number;
  averageScore: number;
}

export interface UserProgress {
  quizHistory: QuizResult[];
  signProgress: Record<string, SignProgress>; // key: `${country}-${signId}`
  categoryStats: Record<string, CategoryStats>; // key: `${country}-${category}`
  totalQuizzesTaken: number;
  totalSignsStudied: number;
  lastActivityDate: string;
  streakDays: number; // consecutive days of activity
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD format
  quizzesTaken: number;
  signsStudied: number;
}
