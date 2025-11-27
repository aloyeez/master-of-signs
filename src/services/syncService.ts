// Sync Service
// Handles data synchronization using Firestore with PIN code transfer

import {
  collection,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  Timestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import type { UserProgress } from '../types/progress';
import { loadProgress, saveProgress } from './progressService';

const COLLECTION_NAME = 'user-progress';
const PIN_LENGTH = 6;
const EXPIRATION_MINUTES = 10; // PIN expires after 10 minutes

export interface SyncData {
  progress: UserProgress;
  learnedSignsCZ: number[];
  learnedSignsAT: number[];
  createdAt: Date;
  expiresAt: Date;
}

// Generate a random 6-digit PIN code
export const generatePIN = (): string => {
  const pin = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(PIN_LENGTH, '0');
  return pin;
};

// Check if Firebase is ready
export const isSyncAvailable = (): boolean => {
  return isFirebaseConfigured() && !!db;
};

// Export progress to Firestore with a PIN code
export const exportProgress = async (): Promise<{ pin: string; expiresAt: Date }> => {
  if (!isSyncAvailable()) {
    throw new Error('Firebase není nakonfigurován. Zkontrolujte .env soubor.');
  }

  // Load all data from localStorage
  const progress = loadProgress();
  const learnedCZ = localStorage.getItem('cz-learned-signs');
  const learnedAT = localStorage.getItem('at-learned-signs');

  // Generate unique PIN
  let pin = generatePIN();
  let attempts = 0;
  const maxAttempts = 10;

  // Try to find an unused PIN (unlikely to collide, but just in case)
  while (attempts < maxAttempts) {
    const pinDoc = doc(db!, COLLECTION_NAME, pin);
    const existingDoc = await getDoc(pinDoc);

    if (!existingDoc.exists()) {
      break;
    }

    pin = generatePIN();
    attempts++;
  }

  if (attempts >= maxAttempts) {
    throw new Error('Nepodařilo se vygenerovat unikátní PIN. Zkuste to znovu.');
  }

  // Calculate expiration time
  const now = new Date();
  const expiresAt = new Date(now.getTime() + EXPIRATION_MINUTES * 60 * 1000);

  // Store data in Firestore
  try {
    await setDoc(doc(db!, COLLECTION_NAME, pin), {
      progress: JSON.stringify(progress),
      learnedSignsCZ: learnedCZ ? learnedCZ : '[]',
      learnedSignsAT: learnedAT ? learnedAT : '[]',
      createdAt: Timestamp.fromDate(now),
      expiresAt: Timestamp.fromDate(expiresAt),
    });

    return { pin, expiresAt };
  } catch (error) {
    console.error('Error exporting progress:', error);
    throw new Error('Nepodařilo se exportovat data. Zkontrolujte připojení k internetu.');
  }
};

// Import progress from Firestore using PIN code
export const importProgress = async (pin: string): Promise<SyncData> => {
  if (!isSyncAvailable()) {
    throw new Error('Firebase není nakonfigurován. Zkontrolujte .env soubor.');
  }

  // Validate PIN format
  if (!/^\d{6}$/.test(pin)) {
    throw new Error('Neplatný formát PIN. Zadejte 6místný kód.');
  }

  try {
    const pinDoc = doc(db!, COLLECTION_NAME, pin);
    const docSnapshot = await getDoc(pinDoc);

    if (!docSnapshot.exists()) {
      throw new Error('PIN nebyl nalezen. Zkontrolujte kód a zkuste to znovu.');
    }

    const data = docSnapshot.data();

    // Check expiration
    const expiresAt = data.expiresAt.toDate();
    const now = new Date();

    if (now > expiresAt) {
      // Delete expired data
      await deleteDoc(pinDoc);
      throw new Error('Platnost tohoto PIN kódu vypršela. Vygenerujte nový na zdrojovém zařízení.');
    }

    // Parse and return progress data
    const progress: UserProgress = JSON.parse(data.progress);
    const learnedSignsCZ: number[] = JSON.parse(data.learnedSignsCZ || '[]');
    const learnedSignsAT: number[] = JSON.parse(data.learnedSignsAT || '[]');

    return {
      progress,
      learnedSignsCZ,
      learnedSignsAT,
      createdAt: data.createdAt.toDate(),
      expiresAt,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    console.error('Error importing progress:', error);
    throw new Error('Nepodařilo se importovat data. Zkontrolujte připojení k internetu.');
  }
};

// Apply imported data to local storage
export const applyImportedData = (syncData: SyncData): void => {
  // Save progress
  saveProgress(syncData.progress);

  // Save learned signs
  if (syncData.learnedSignsCZ) {
    localStorage.setItem('cz-learned-signs', JSON.stringify(syncData.learnedSignsCZ));
  }

  if (syncData.learnedSignsAT) {
    localStorage.setItem('at-learned-signs', JSON.stringify(syncData.learnedSignsAT));
  }
};

// Delete PIN data after successful import (optional, for security)
export const deletePINData = async (pin: string): Promise<void> => {
  if (!isSyncAvailable()) {
    return;
  }

  try {
    const pinDoc = doc(db!, COLLECTION_NAME, pin);
    await deleteDoc(pinDoc);
  } catch (error) {
    console.error('Error deleting PIN data:', error);
    // Don't throw error - this is not critical
  }
};

// Merge imported progress with existing progress
export const mergeProgress = (
  existingProgress: UserProgress,
  importedProgress: UserProgress,
  strategy: 'replace' | 'merge' | 'keep' = 'merge'
): UserProgress => {
  if (strategy === 'replace') {
    return importedProgress;
  }

  if (strategy === 'keep') {
    return existingProgress;
  }

  // Merge strategy: combine data, keeping the best of both
  const merged: UserProgress = {
    ...existingProgress,
  };

  // Merge quiz history (combine and deduplicate by id)
  const allQuizzes = [...existingProgress.quizHistory, ...importedProgress.quizHistory];
  const uniqueQuizzes = allQuizzes.filter(
    (quiz, index, self) =>
      index === self.findIndex((q) => q.id === quiz.id)
  );
  merged.quizHistory = uniqueQuizzes
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 100);

  // Merge sign progress (keep highest progress for each sign)
  merged.signProgress = { ...existingProgress.signProgress };
  Object.entries(importedProgress.signProgress).forEach(([key, importedSign]) => {
    const existingSign = merged.signProgress[key];

    if (!existingSign) {
      merged.signProgress[key] = importedSign;
    } else {
      // Keep the sign with more total attempts and better accuracy
      const existingTotal = existingSign.timesCorrect + existingSign.timesWrong;
      const importedTotal = importedSign.timesCorrect + importedSign.timesWrong;
      const existingAccuracy = existingTotal > 0 ? existingSign.timesCorrect / existingTotal : 0;
      const importedAccuracy = importedTotal > 0 ? importedSign.timesCorrect / importedTotal : 0;

      if (importedTotal > existingTotal ||
          (importedTotal === existingTotal && importedAccuracy > existingAccuracy)) {
        merged.signProgress[key] = importedSign;
      }
    }
  });

  // Merge category stats (combine attempts and recalculate averages)
  merged.categoryStats = { ...existingProgress.categoryStats };
  Object.entries(importedProgress.categoryStats).forEach(([key, importedCategory]) => {
    const existingCategory = merged.categoryStats[key];

    if (!existingCategory) {
      merged.categoryStats[key] = importedCategory;
    } else {
      const totalAttempts = existingCategory.totalAttempts + importedCategory.totalAttempts;
      const newAverageScore = totalAttempts > 0
        ? ((existingCategory.averageScore * existingCategory.totalAttempts) +
           (importedCategory.averageScore * importedCategory.totalAttempts)) / totalAttempts
        : 0;

      merged.categoryStats[key] = {
        ...existingCategory,
        totalAttempts,
        correctAnswers: existingCategory.correctAnswers + importedCategory.correctAnswers,
        wrongAnswers: existingCategory.wrongAnswers + importedCategory.wrongAnswers,
        averageScore: newAverageScore,
      };
    }
  });

  // Update totals
  merged.totalQuizzesTaken = merged.quizHistory.length;
  merged.totalSignsStudied = Object.keys(merged.signProgress).length;

  // Keep the most recent activity date
  const existingDate = new Date(existingProgress.lastActivityDate);
  const importedDate = new Date(importedProgress.lastActivityDate);
  merged.lastActivityDate = existingDate > importedDate
    ? existingProgress.lastActivityDate
    : importedProgress.lastActivityDate;

  // Keep the higher streak
  merged.streakDays = Math.max(existingProgress.streakDays, importedProgress.streakDays);

  return merged;
};
