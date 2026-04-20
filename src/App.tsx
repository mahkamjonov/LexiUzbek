import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import VocabularyList from './components/VocabularyList';
import Quiz from './components/Quiz';
import Results from './components/Results';
import Stats from './components/Stats';
import WordModal from './components/WordModal';
import FolderModal from './components/FolderModal';
import { storage } from './lib/storage';
import { Word, Folder, UserStats, QuizResult } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [words, setWords] = useState<Word[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalWords: 0,
    masteryPercentage: 0,
    wordsLearnedThisWeek: 0,
    streak: 0,
  });

  // Quiz State
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [quizResults, setQuizResults] = useState<QuizResult[] | null>(null);

  // Modal State
  const [isWordModalOpen, setIsWordModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<Word | null>(null);

  // Load data on mount
  useEffect(() => {
    const loadedWords = storage.getWords();
    const loadedFolders = storage.getFolders();
    const loadedStats = storage.getStats();
    
    setWords(loadedWords);
    setFolders(loadedFolders);
    setStats(loadedStats);

    // Add initial data if empty
    if (loadedWords.length === 0 && loadedFolders.length === 1 && loadedFolders[0].id === 'default') {
      const initialWords: Word[] = [
        { id: '1', english: 'Apple', uzbek: 'Olma', folderId: 'default', difficulty: 'Easy', mastered: false, isDifficult: false, createdAt: Date.now(), correctCount: 0, wrongCount: 0, description: 'A round fruit with red or green skin', example: 'I eat an apple every day.' },
        { id: '2', english: 'Book', uzbek: 'Kitob', folderId: 'default', difficulty: 'Easy', mastered: false, isDifficult: false, createdAt: Date.now(), correctCount: 0, wrongCount: 0, description: 'A set of printed pages, bound together', example: 'She is reading a book.' },
        { id: '3', english: 'Computer', uzbek: 'Kompyuter', folderId: 'default', difficulty: 'Medium', mastered: false, isDifficult: false, createdAt: Date.now(), correctCount: 0, wrongCount: 0, description: 'An electronic device for storing and processing data', example: 'I use my computer for work.' },
      ];
      setWords(initialWords);
      storage.saveWords(initialWords);
    }

    // Update streak logic
    const today = new Date().toISOString().split('T')[0];
    if (loadedStats.lastPracticeDate !== today) {
      // Check if it was yesterday to increment, otherwise reset if more than 1 day
      const lastDate = loadedStats.lastPracticeDate ? new Date(loadedStats.lastPracticeDate) : null;
      const diff = lastDate ? (new Date(today).getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24) : null;
      
      if (diff === 1) {
        // Keep streak as is until they practice today
      } else if (diff && diff > 1) {
        const newStats = { ...loadedStats, streak: 0 };
        setStats(newStats);
        storage.saveStats(newStats);
      }
    }
  }, []);

  const handleSaveWord = (wordData: Partial<Word>) => {
    let newWords: Word[];
    if (editingWord) {
      newWords = words.map(w => w.id === editingWord.id ? { ...w, ...wordData } as Word : w);
    } else {
      const newWord: Word = {
        id: Math.random().toString(36).substr(2, 9),
        english: wordData.english!,
        uzbek: wordData.uzbek!,
        phonetic: wordData.phonetic,
        description: wordData.description,
        example: wordData.example,
        folderId: wordData.folderId!,
        difficulty: wordData.difficulty!,
        mastered: false,
        isDifficult: wordData.difficulty === 'Hard',
        createdAt: Date.now(),
        correctCount: 0,
        wrongCount: 0,
      };
      newWords = [newWord, ...words];
    }
    setWords(newWords);
    storage.saveWords(newWords);
    setEditingWord(null);
  };

  const handleDeleteWord = (id: string) => {
    const newWords = words.filter(w => w.id !== id);
    setWords(newWords);
    storage.saveWords(newWords);
  };

  const handleSaveFolder = (folderData: Partial<Folder>) => {
    const newFolder: Folder = {
      id: Math.random().toString(36).substr(2, 9),
      name: folderData.name!,
      color: folderData.color!,
      createdAt: Date.now(),
    };
    const newFolders = [...folders, newFolder];
    setFolders(newFolders);
    storage.saveFolders(newFolders);
  };

  const handleQuizFinish = (results: QuizResult[]) => {
    setQuizResults(results);
    setIsQuizActive(false);

    // Update word stats
    const newWords = words.map(word => {
      const result = results.find(r => r.wordId === word.id);
      if (result) {
        const correctCount = word.correctCount + (result.isCorrect ? 1 : 0);
        const wrongCount = word.wrongCount + (result.isCorrect ? 0 : 1);
        const mastered = correctCount >= 5 && (correctCount / (correctCount + wrongCount)) >= 0.8;
        const isDifficult = !result.isCorrect || word.isDifficult;
        
        return {
          ...word,
          correctCount,
          wrongCount,
          mastered,
          isDifficult,
          lastPracticed: Date.now()
        };
      }
      return word;
    });

    setWords(newWords);
    storage.saveWords(newWords);

    // Update user stats
    const today = new Date().toISOString().split('T')[0];
    const newStreak = stats.lastPracticeDate === today ? stats.streak : stats.streak + 1;
    const newStats: UserStats = {
      ...stats,
      streak: newStreak,
      lastPracticeDate: today,
      totalWords: newWords.length,
      masteryPercentage: Math.round((newWords.filter(w => w.mastered).length / newWords.length) * 100) || 0,
    };
    setStats(newStats);
    storage.saveStats(newStats);
  };

  const handleExport = () => {
    const data = { words, folders, stats };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lexiuzbek_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.words) {
          setWords(data.words);
          storage.saveWords(data.words);
        }
        if (data.folders) {
          setFolders(data.folders);
          storage.saveFolders(data.folders);
        }
        if (data.stats) {
          setStats(data.stats);
          storage.saveStats(data.stats);
        }
        alert('Data imported successfully!');
      } catch (err) {
        alert('Failed to import data. Invalid file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-uz-blue/30">
      <div className="max-w-5xl mx-auto px-4 pt-8 pb-32 md:pt-24">
        
        <AnimatePresence mode="wait">
          {isQuizActive ? (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Quiz 
                words={words} 
                folders={folders} 
                onFinish={handleQuizFinish}
                onExit={() => setIsQuizActive(false)}
              />
            </motion.div>
          ) : quizResults ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Results 
                results={quizResults} 
                words={words}
                onRetry={() => {
                  setQuizResults(null);
                  setIsQuizActive(true);
                }}
                onHome={() => setQuizResults(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'dashboard' && (
                <Dashboard 
                  stats={stats} 
                  words={words} 
                  onStartPractice={() => setActiveTab('quiz')}
                  onAddWord={() => setIsWordModalOpen(true)}
                />
              )}
              {activeTab === 'vocabulary' && (
                <VocabularyList 
                  words={words} 
                  folders={folders}
                  onAddWord={() => setIsWordModalOpen(true)}
                  onEditWord={(word) => {
                    setEditingWord(word);
                    setIsWordModalOpen(true);
                  }}
                  onDeleteWord={handleDeleteWord}
                  onAddFolder={() => setIsFolderModalOpen(true)}
                  onExport={handleExport}
                  onImport={handleImport}
                />
              )}
              {activeTab === 'quiz' && (
                <Quiz 
                  words={words} 
                  folders={folders} 
                  onFinish={handleQuizFinish}
                  onExit={() => setActiveTab('dashboard')}
                />
              )}
              {activeTab === 'stats' && (
                <Stats stats={stats} words={words} />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {!isQuizActive && !quizResults && (
          <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
        )}

        <WordModal 
          isOpen={isWordModalOpen} 
          onClose={() => {
            setIsWordModalOpen(false);
            setEditingWord(null);
          }}
          onSave={handleSaveWord}
          folders={folders}
          initialWord={editingWord}
        />

        <FolderModal 
          isOpen={isFolderModalOpen}
          onClose={() => setIsFolderModalOpen(false)}
          onSave={handleSaveFolder}
        />
      </div>
    </div>
  );
}
