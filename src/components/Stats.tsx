import React from 'react';
import { motion } from 'motion/react';
import { BarChart2, Target, Calendar, Award, Zap } from 'lucide-react';
import { Word, UserStats } from '../types';
import { cn } from '../lib/utils';

interface StatsProps {
  stats: UserStats;
  words: Word[];
}

export default function Stats({ stats, words }: StatsProps) {
  const masteredCount = words.filter(w => w.mastered).length;
  const totalWords = words.length;
  const masteryPercentage = totalWords > 0 ? Math.round((masteredCount / totalWords) * 100) : 0;

  const difficultyStats = {
    Easy: words.filter(w => w.difficulty === 'Easy').length,
    Medium: words.filter(w => w.difficulty === 'Medium').length,
    Hard: words.filter(w => w.difficulty === 'Hard').length,
  };

  return (
    <div className="space-y-8 pb-24">
      <header>
        <h1 className="text-3xl font-display font-bold">Progress & Statistics</h1>
        <p className="text-white/60">Your learning journey at a glance</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass p-8 rounded-[2.5rem] space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Target className="text-uz-blue" />
              Mastery Progress
            </h3>
            <span className="text-3xl font-display font-bold text-uz-blue">{masteryPercentage}%</span>
          </div>
          <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${masteryPercentage}%` }}
              className="h-full uz-gradient"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-white/40">Mastered</p>
              <p className="text-2xl font-bold">{masteredCount}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-white/40">Learning</p>
              <p className="text-2xl font-bold">{totalWords - masteredCount}</p>
            </div>
          </div>
        </div>

        <div className="glass p-8 rounded-[2.5rem] space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Zap className="text-orange-500" />
            Daily Streak
          </h3>
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500/20 blur-2xl rounded-full" />
              <div className="relative bg-orange-500/10 p-6 rounded-full border border-orange-500/20">
                <Award size={48} className="text-orange-500" />
              </div>
            </div>
            <div>
              <p className="text-4xl font-display font-bold">{stats.streak} Days</p>
              <p className="text-white/60">Keep it up! You're on fire.</p>
            </div>
          </div>
          <div className="flex gap-2 pt-4">
            {[...Array(7)].map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex-1 h-12 rounded-xl flex items-center justify-center font-bold text-xs",
                  i < stats.streak % 7 ? "bg-orange-500 text-white" : "bg-white/5 text-white/20"
                )}
              >
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="glass p-8 rounded-[2.5rem] space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <BarChart2 className="text-uz-green" />
          Difficulty Distribution
        </h3>
        <div className="grid grid-cols-3 gap-4 h-48 items-end">
          {Object.entries(difficultyStats).map(([label, count]) => {
            const height = totalWords > 0 ? (count / totalWords) * 100 : 0;
            return (
              <div key={label} className="space-y-4 flex flex-col items-center">
                <div className="w-full relative group">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    className={cn(
                      "w-full rounded-t-2xl min-h-[4px]",
                      label === 'Easy' ? "bg-uz-green" : label === 'Medium' ? "bg-uz-blue" : "bg-uz-red"
                    )}
                  />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity font-bold">
                    {count}
                  </div>
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-white/40">{label}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
