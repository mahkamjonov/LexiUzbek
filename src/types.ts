export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Word {
  id: string;
  english: string;
  uzbek: string;
  phonetic?: string;
  description?: string;
  example?: string;
  folderId: string;
  difficulty: Difficulty;
  mastered: boolean;
  isDifficult: boolean;
  createdAt: number;
  lastPracticed?: number;
  correctCount: number;
  wrongCount: number;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface UserStats {
  totalWords: number;
  masteryPercentage: number;
  wordsLearnedThisWeek: number;
  streak: number;
  lastPracticeDate?: string;
}

export type QuizMode = 'EN_UZ' | 'UZ_EN' | 'MIXED' | 'SPACED';
export type QuizType = 'TYPING' | 'MULTIPLE_CHOICE';

export interface QuizSettings {
  folderId: string | 'ALL';
  mode: QuizMode;
  type: QuizType;
  count: number;
}

export interface QuizResult {
  wordId: string;
  isCorrect: boolean;
  userAnswer: string;
  timeTaken: number;
}
