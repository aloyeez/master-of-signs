// Progress Service
// Handles all progress tracking data persistence using localStorage

import type {
  UserProgress,
  QuizResult,
  SignProgress,
  CategoryStats,
  CountryCode,
  QuizType,
} from '../types/progress';

const STORAGE_KEY = 'road-signs-progress';

// Initialize empty progress structure
const getEmptyProgress = (): UserProgress => ({
  quizHistory: [],
  signProgress: {},
  categoryStats: {},
  totalQuizzesTaken: 0,
  totalSignsStudied: 0,
  lastActivityDate: new Date().toISOString(),
  streakDays: 0,
});

// Load progress from localStorage
export const loadProgress = (): UserProgress => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return getEmptyProgress();
    }

    const parsed = JSON.parse(stored);
    // Validate basic structure
    if (!parsed.quizHistory || !parsed.signProgress || !parsed.categoryStats) {
      console.warn('Invalid progress data, resetting...');
      return getEmptyProgress();
    }

    return parsed as UserProgress;
  } catch (error) {
    console.error('Error loading progress:', error);
    return getEmptyProgress();
  }
};

// Save progress to localStorage
export const saveProgress = (progress: UserProgress): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Error saving progress:', error);
  }
};

// Reset all progress
export const resetProgress = (): UserProgress => {
  const emptyProgress = getEmptyProgress();
  saveProgress(emptyProgress);

  // Also clear flashcard learned signs for all countries
  localStorage.removeItem('cz-learned-signs');
  localStorage.removeItem('at-learned-signs');

  return emptyProgress;
};

// Calculate streak days
const calculateStreak = (lastActivityDate: string): number => {
  const now = new Date();
  const lastActivity = new Date(lastActivityDate);

  // Reset to start of day for comparison
  now.setHours(0, 0, 0, 0);
  lastActivity.setHours(0, 0, 0, 0);

  const diffTime = now.getTime() - lastActivity.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // If last activity was today or yesterday, continue streak
  // Otherwise reset to 1
  return diffDays <= 1 ? diffDays : 0;
};

// Record quiz result
export const recordQuizResult = (
  progress: UserProgress,
  result: QuizResult
): UserProgress => {
  const newProgress = { ...progress };

  // Add to quiz history (keep last 100 quizzes)
  newProgress.quizHistory = [result, ...progress.quizHistory].slice(0, 100);

  // Update total quizzes taken
  newProgress.totalQuizzesTaken += 1;

  // Update activity date and streak
  const today = new Date().toISOString().split('T')[0];
  const lastActivityDay = progress.lastActivityDate.split('T')[0];

  if (today !== lastActivityDay) {
    const streakBonus = calculateStreak(progress.lastActivityDate);
    newProgress.streakDays = progress.streakDays + 1 - streakBonus;
  }
  newProgress.lastActivityDate = new Date().toISOString();

  // Update category stats
  const categoryKey = `${result.country}-${result.category}`;
  const existingCategoryStats = progress.categoryStats[categoryKey] || {
    category: result.category,
    country: result.country,
    totalAttempts: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    averageScore: 0,
  };

  const updatedCategoryStats: CategoryStats = {
    ...existingCategoryStats,
    totalAttempts: existingCategoryStats.totalAttempts + 1,
    correctAnswers: existingCategoryStats.correctAnswers + result.correctAnswers,
    wrongAnswers: existingCategoryStats.wrongAnswers + result.wrongAnswers,
    averageScore: 0, // Will calculate below
  };

  // Calculate new average score
  updatedCategoryStats.averageScore =
    ((existingCategoryStats.averageScore * existingCategoryStats.totalAttempts) +
      result.score) /
    updatedCategoryStats.totalAttempts;

  newProgress.categoryStats[categoryKey] = updatedCategoryStats;

  saveProgress(newProgress);
  return newProgress;
};

// Update individual sign progress
export const updateSignProgress = (
  progress: UserProgress,
  country: CountryCode,
  signId: number,
  isCorrect: boolean
): UserProgress => {
  const newProgress = { ...progress };
  const signKey = `${country}-${signId}`;

  const existingSignProgress = progress.signProgress[signKey] || {
    signId,
    country,
    timesCorrect: 0,
    timesWrong: 0,
    lastStudied: new Date().toISOString(),
    mastered: false,
  };

  const updatedSignProgress: SignProgress = {
    ...existingSignProgress,
    timesCorrect: existingSignProgress.timesCorrect + (isCorrect ? 1 : 0),
    timesWrong: existingSignProgress.timesWrong + (isCorrect ? 0 : 1),
    lastStudied: new Date().toISOString(),
    mastered: false, // Will calculate below
  };

  // Consider a sign mastered if answered correctly at least 5 times
  // and accuracy is >= 80%
  const totalAttempts = updatedSignProgress.timesCorrect + updatedSignProgress.timesWrong;
  const accuracy = totalAttempts > 0
    ? (updatedSignProgress.timesCorrect / totalAttempts) * 100
    : 0;

  updatedSignProgress.mastered =
    updatedSignProgress.timesCorrect >= 5 && accuracy >= 80;

  newProgress.signProgress[signKey] = updatedSignProgress;

  // Track unique signs studied
  const uniqueSigns = new Set(Object.keys(newProgress.signProgress));
  newProgress.totalSignsStudied = uniqueSigns.size;

  saveProgress(newProgress);
  return newProgress;
};

// Get statistics for a specific country
export const getCountryStats = (
  progress: UserProgress,
  country: CountryCode
) => {
  const countryQuizzes = progress.quizHistory.filter(q => q.country === country);
  const countryCategories = Object.values(progress.categoryStats).filter(
    c => c.country === country
  );
  const countrySigns = Object.values(progress.signProgress).filter(
    s => s.country === country
  );

  const totalQuizzes = countryQuizzes.length;
  const averageScore = totalQuizzes > 0
    ? countryQuizzes.reduce((sum, q) => sum + q.score, 0) / totalQuizzes
    : 0;

  const masteredSigns = countrySigns.filter(s => s.mastered).length;
  const totalStudiedSigns = countrySigns.length;

  return {
    totalQuizzes,
    averageScore: Math.round(averageScore),
    masteredSigns,
    totalStudiedSigns,
    categoryStats: countryCategories,
    recentQuizzes: countryQuizzes.slice(0, 10),
  };
};

// Get overall statistics
export const getOverallStats = (progress: UserProgress) => {
  const totalQuizzes = progress.quizHistory.length;
  const averageScore = totalQuizzes > 0
    ? progress.quizHistory.reduce((sum, q) => sum + q.score, 0) / totalQuizzes
    : 0;

  const masteredSigns = Object.values(progress.signProgress).filter(
    s => s.mastered
  ).length;

  const bestCategory = Object.values(progress.categoryStats).reduce(
    (best, current) =>
      current.averageScore > best.averageScore ? current : best,
    { category: 'N/A', averageScore: 0, country: 'CZ' as CountryCode, totalAttempts: 0, correctAnswers: 0, wrongAnswers: 0 }
  );

  const weakestCategory = Object.values(progress.categoryStats).reduce(
    (worst, current) =>
      current.totalAttempts > 0 && current.averageScore < worst.averageScore
        ? current
        : worst,
    { category: 'N/A', averageScore: 100, country: 'CZ' as CountryCode, totalAttempts: 0, correctAnswers: 0, wrongAnswers: 0 }
  );

  return {
    totalQuizzes,
    averageScore: Math.round(averageScore),
    masteredSigns,
    totalStudiedSigns: progress.totalSignsStudied,
    streakDays: progress.streakDays,
    bestCategory: bestCategory.totalAttempts > 0 ? bestCategory : null,
    weakestCategory: weakestCategory.totalAttempts > 0 ? weakestCategory : null,
  };
};

// Get signs that need practice (wrong more than right)
export const getSignsNeedingPractice = (
  progress: UserProgress,
  country: CountryCode,
  limit: number = 10
): SignProgress[] => {
  return Object.values(progress.signProgress)
    .filter(s => s.country === country && !s.mastered)
    .sort((a, b) => {
      const accuracyA = a.timesCorrect / (a.timesCorrect + a.timesWrong);
      const accuracyB = b.timesCorrect / (b.timesCorrect + b.timesWrong);
      return accuracyA - accuracyB;
    })
    .slice(0, limit);
};
