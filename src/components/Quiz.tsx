import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Check, X, ArrowRight, RotateCcw, Home, Volume2, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Word, QuizSettings, QuizResult, Folder } from '../types';
import { cn } from '../lib/utils';

interface QuizProps {
  words: Word[];
  folders: Folder[];
  onFinish: (results: QuizResult[]) => void;
  onExit: () => void;
}

export default function Quiz({ words, folders, onFinish, onExit }: QuizProps) {
  const [quizStarted, setQuizStarted] = useState(false);
  const [settings, setSettings] = useState<QuizSettings>({
    folderId: 'ALL',
    mode: 'MIXED',
    type: 'TYPING',
    count: 10
  });
  const [quizWords, setQuizWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [startTime, setStartTime] = useState(0);
  const [feedback, setFeedback] = useState<'CORRECT' | 'WRONG' | null>(null);

  const currentWord = quizWords[currentIndex];

  const startQuiz = (s: QuizSettings) => {
    let pool = words;
    if (s.folderId !== 'ALL') {
      pool = words.filter(w => w.folderId === s.folderId);
    }

    if (s.mode === 'SPACED') {
      // Prioritize difficult and unpracticed words
      pool = [...pool].sort((a, b) => {
        if (a.isDifficult && !b.isDifficult) return -1;
        if (!a.isDifficult && b.isDifficult) return 1;
        return (a.lastPracticed || 0) - (b.lastPracticed || 0);
      });
    } else {
      // Shuffle
      pool = [...pool].sort(() => Math.random() - 0.5);
    }

    if (pool.length === 0) {
      alert('No words found in the selected folder. Please add some words first!');
      return;
    }

    setQuizWords(pool.slice(0, s.count));
    setQuizStarted(true);
    setCurrentIndex(0);
    setResults([]);
    setStartTime(Date.now());
  };

  const handleSpeak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (showAnswer || !currentWord) return;

    const isEnToUz = settings.mode === 'EN_UZ' || (settings.mode === 'MIXED' && currentIndex % 2 === 0);
    const correctValue = isEnToUz ? currentWord.uzbek : currentWord.english;
    
    const isCorrect = userAnswer.trim().toLowerCase() === correctValue.trim().toLowerCase();
    
    setFeedback(isCorrect ? 'CORRECT' : 'WRONG');
    setShowAnswer(true);

    const result: QuizResult = {
      wordId: currentWord.id,
      isCorrect,
      userAnswer,
      timeTaken: Date.now() - startTime
    };

    setResults(prev => [...prev, result]);
  };

  const nextWord = () => {
    if (currentIndex + 1 < quizWords.length) {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer('');
      setShowAnswer(false);
      setFeedback(null);
      setStartTime(Date.now());
    } else {
      onFinish(results);
      const score = results.filter(r => r.isCorrect).length;
      if (score / quizWords.length >= 0.8) {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#0099B5', '#1EB53A', '#FFFFFF']
        });
      }
    }
  };

  if (!quizStarted) {
    return (
      <div className="max-w-xl mx-auto space-y-8 pb-24">
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-display font-bold">Practice Mode</h1>
          <p className="text-white/60">Choose your settings and start learning</p>
        </header>

        <div className="glass p-8 rounded-3xl space-y-6">
          <div className="space-y-4">
            <label className="text-sm font-bold uppercase tracking-widest text-white/40">Select Folder</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setSettings(prev => ({ ...prev, folderId: 'ALL' }))}
                className={cn(
                  "px-4 py-3 rounded-xl border transition-all",
                  settings.folderId === 'ALL' ? "bg-uz-blue border-uz-blue text-white" : "bg-white/5 border-white/10 text-white/60 hover:border-white/20"
                )}
              >
                All Folders
              </button>
              {folders.map(f => (
                <button 
                  key={f.id}
                  onClick={() => setSettings(prev => ({ ...prev, folderId: f.id }))}
                  className={cn(
                    "px-4 py-3 rounded-xl border transition-all truncate",
                    settings.folderId === f.id ? "bg-uz-blue border-uz-blue text-white" : "bg-white/5 border-white/10 text-white/60 hover:border-white/20"
                  )}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold uppercase tracking-widest text-white/40">Quiz Mode</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'EN_UZ', label: 'EN → UZ' },
                { id: 'UZ_EN', label: 'UZ → EN' },
                { id: 'MIXED', label: 'Mixed' },
                { id: 'SPACED', label: 'Spaced Rep' },
              ].map(m => (
                <button 
                  key={m.id}
                  onClick={() => setSettings(prev => ({ ...prev, mode: m.id as any }))}
                  className={cn(
                    "px-4 py-3 rounded-xl border transition-all",
                    settings.mode === m.id ? "bg-uz-blue border-uz-blue text-white" : "bg-white/5 border-white/10 text-white/60 hover:border-white/20"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={() => startQuiz(settings)}
            className="w-full uz-gradient py-4 rounded-2xl font-bold text-lg shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Play size={20} />
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  const progress = ((currentIndex + 1) / quizWords.length) * 100;
  const isEnToUz = settings.mode === 'EN_UZ' || (settings.mode === 'MIXED' && currentIndex % 2 === 0);
  const question = isEnToUz ? currentWord.english : currentWord.uzbek;
  const answer = isEnToUz ? currentWord.uzbek : currentWord.english;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-24">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-white/40 hover:text-white transition-colors flex items-center gap-2">
          <Home size={20} />
          <span>Exit</span>
        </button>
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">Question</p>
          <p className="text-xl font-display font-bold">{currentIndex + 1} / {quizWords.length}</p>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full uz-gradient"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="glass p-8 md:p-12 rounded-[2.5rem] space-y-12 relative overflow-hidden"
        >
          {feedback && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                "absolute top-4 right-4 p-3 rounded-2xl",
                feedback === 'CORRECT' ? "bg-uz-green/20 text-uz-green" : "bg-uz-red/20 text-uz-red"
              )}
            >
              {feedback === 'CORRECT' ? <Check size={32} /> : <X size={32} />}
            </motion.div>
          )}

          <div className="text-center space-y-4">
            <p className="text-sm font-bold uppercase tracking-widest text-uz-blue">
              {isEnToUz ? 'Translate to Uzbek' : 'Translate to English'}
            </p>
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="flex items-center justify-center gap-4">
                <h2 className="text-5xl md:text-7xl font-display font-bold">{question}</h2>
                {isEnToUz && (
                  <button 
                    onClick={() => handleSpeak(question)}
                    className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors text-uz-blue"
                  >
                    <Volume2 size={24} />
                  </button>
                )}
              </div>
              {isEnToUz && currentWord.phonetic && (
                <p className="text-xl text-white/40 font-medium">[{currentWord.phonetic}]</p>
              )}
            </div>
            {currentWord.description && (
              <p className="text-white/40 italic max-w-md mx-auto">{currentWord.description}</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <input 
                autoFocus
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                disabled={showAnswer}
                placeholder="Type your answer..."
                className={cn(
                  "w-full bg-white/5 border-2 py-6 px-8 rounded-3xl text-2xl text-center focus:outline-none transition-all",
                  showAnswer 
                    ? (feedback === 'CORRECT' ? "border-uz-green bg-uz-green/10" : "border-uz-red bg-uz-red/10")
                    : "border-white/10 focus:border-uz-blue focus:bg-white/10"
                )}
              />
            </div>

            {showAnswer ? (
              <div className="space-y-6">
                {feedback === 'WRONG' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-2"
                  >
                    <p className="text-white/40 text-sm uppercase font-bold tracking-widest">Correct Answer</p>
                    <p className="text-3xl font-bold text-uz-green">{answer}</p>
                  </motion.div>
                )}
                
                {currentWord.example && (
                  <div className="p-4 bg-white/5 rounded-2xl text-center">
                    <p className="text-sm text-white/60 italic">"{currentWord.example}"</p>
                  </div>
                )}

                <button 
                  type="button"
                  onClick={nextWord}
                  className="w-full bg-white text-black py-5 rounded-2xl font-bold text-xl flex items-center justify-center gap-2 hover:bg-white/90 transition-all"
                >
                  <span>{currentIndex + 1 === quizWords.length ? 'Finish Quiz' : 'Next Word'}</span>
                  <ArrowRight size={24} />
                </button>
              </div>
            ) : (
              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => setShowAnswer(true)}
                  className="flex-1 glass py-5 rounded-2xl font-bold text-white/60 hover:text-white transition-all"
                >
                  Show Answer
                </button>
                <button 
                  type="submit"
                  className="flex-1 uz-gradient py-5 rounded-2xl font-bold text-xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Submit
                </button>
              </div>
            )}
          </form>
        </motion.div>
      </AnimatePresence>

      <div className="text-center">
        <p className="text-white/20 text-xs flex items-center justify-center gap-2">
          <HelpCircle size={14} />
          Press Enter to submit
        </p>
      </div>
    </div>
  );
}
