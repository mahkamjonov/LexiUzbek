import React from 'react';
import { motion } from 'motion/react';
import { Trophy, RotateCcw, Home, CheckCircle, XCircle, Clock } from 'lucide-react';
import { QuizResult, Word } from '../types';
import { cn } from '../lib/utils';

interface ResultsProps {
  results: QuizResult[];
  words: Word[];
  onRetry: () => void;
  onHome: () => void;
}

export default function Results({ results, words, onRetry, onHome }: ResultsProps) {
  const correctCount = results.filter(r => r.isCorrect).length;
  const totalCount = results.length;
  const percentage = Math.round((correctCount / totalCount) * 100);
  const totalTime = results.reduce((acc, r) => acc + r.timeTaken, 0);
  const avgTime = Math.round(totalTime / totalCount / 1000 * 10) / 10;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-24">
      <header className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-block p-6 bg-uz-blue/20 rounded-full text-uz-blue mb-4"
        >
          <Trophy size={64} />
        </motion.div>
        <h1 className="text-5xl font-display font-bold">Quiz Complete!</h1>
        <p className="text-white/60 text-xl">You scored <span className="text-white font-bold">{percentage}%</span></p>
      </header>

      <div className="grid grid-cols-3 gap-4">
        <div className="glass p-6 rounded-3xl text-center space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">Correct</p>
          <p className="text-3xl font-display font-bold text-uz-green">{correctCount}</p>
        </div>
        <div className="glass p-6 rounded-3xl text-center space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">Wrong</p>
          <p className="text-3xl font-display font-bold text-uz-red">{totalCount - correctCount}</p>
        </div>
        <div className="glass p-6 rounded-3xl text-center space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">Avg Time</p>
          <p className="text-3xl font-display font-bold text-uz-blue">{avgTime}s</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-display font-bold px-2">Review Mistakes</h3>
        <div className="space-y-2">
          {results.map((result, idx) => {
            const word = words.find(w => w.id === result.wordId);
            if (!word) return null;
            return (
              <div key={idx} className="glass p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-2 rounded-xl",
                    result.isCorrect ? "text-uz-green bg-uz-green/10" : "text-uz-red bg-uz-red/10"
                  )}>
                    {result.isCorrect ? <CheckCircle size={20} /> : <XCircle size={20} />}
                  </div>
                  <div>
                    <h4 className="font-bold">{word.english}</h4>
                    <p className="text-sm text-white/60">{word.uzbek}</p>
                  </div>
                </div>
                {!result.isCorrect && (
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-white/40">Your Answer</p>
                    <p className="text-uz-red font-medium">{result.userAnswer || '(Empty)'}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={onHome}
          className="flex-1 glass py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button 
          onClick={onRetry}
          className="flex-1 uz-gradient py-5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          <RotateCcw size={20} />
          <span>Practice Again</span>
        </button>
      </div>
    </div>
  );
}
