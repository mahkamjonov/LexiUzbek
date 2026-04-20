import { Word, Folder, UserStats } from '../types';

const STORAGE_KEYS = {
  WORDS: 'lexiuzbek_words',
  FOLDERS: 'lexiuzbek_folders',
  STATS: 'lexiuzbek_stats',
};

export const storage = {
  getWords: (): Word[] => {
    const data = localStorage.getItem(STORAGE_KEYS.WORDS);
    return data ? JSON.parse(data) : [];
  },
  saveWords: (words: Word[]) => {
    localStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
  },
  getFolders: (): Folder[] => {
    const data = localStorage.getItem(STORAGE_KEYS.FOLDERS);
    return data ? JSON.parse(data) : [
      { id: 'default', name: 'General', color: '#0099B5', createdAt: Date.now() }
    ];
  },
  saveFolders: (folders: Folder[]) => {
    localStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(folders));
  },
  getStats: (): UserStats => {
    const data = localStorage.getItem(STORAGE_KEYS.STATS);
    return data ? JSON.parse(data) : {
      totalWords: 0,
      masteryPercentage: 0,
      wordsLearnedThisWeek: 0,
      streak: 0,
    };
  },
  saveStats: (stats: UserStats) => {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  },
};
