import React from 'react';
import { motion } from 'motion/react';
import { Flame, BookOpen, Target, TrendingUp, Plus } from 'lucide-react';
import { UserStats, Word } from '../types';

interface DashboardProps {
  stats: UserStats;
  words: Word[];
  onStartPractice: () => void;
  onAddWord: () => void;
}

export default function Dashboard({ stats, words, onStartPractice, onAddWord }: DashboardProps) {
  const masteredCount = words.filter(w => w.mastered).length;
  const difficultCount = words.filter(w => w.isDifficult).length;

  return (
    <div className="space-y-8 pb-24 md:pb-0">
      <header className="space-y-2">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-display font-bold md:text-6xl"
        >
          Salom, <span className="text-uz-blue">LexiUzbek</span>
        </motion.h1>
        <p className="text-white/60">Ready to expand your vocabulary today?</p>
      </header>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard 
          icon={<Flame className="text-orange-500" />} 
          label="Streak" 
          value={`${stats.streak} Days`} 
          delay={0.1}
        />
        <StatCard 
          icon={<BookOpen className="text-uz-blue" />} 
          label="Total Words" 
          value={words.length.toString()} 
          delay={0.2}
        />
        <StatCard 
          icon={<Target className="text-uz-green" />} 
          label="Mastered" 
          value={masteredCount.toString()} 
          delay={0.3}
        />
        <StatCard 
          icon={<TrendingUp className="text-uz-red" />} 
          label="Difficult" 
          value={difficultCount.toString()} 
          delay={0.4}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStartPractice}
          className="uz-gradient p-8 rounded-3xl flex flex-col items-center justify-center gap-4 text-center group relative overflow-hidden shadow-2xl"
        >
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="bg-white/20 p-4 rounded-2xl">
            <Target size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold">Start Practice</h3>
            <p className="text-white/80 text-sm">Test your knowledge now</p>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAddWord}
          className="glass p-8 rounded-3xl flex flex-col items-center justify-center gap-4 text-center group hover:border-uz-blue/50 transition-colors"
        >
          <div className="bg-uz-blue/20 p-4 rounded-2xl text-uz-blue">
            <Plus size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold">Add New Word</h3>
            <p className="text-white/60 text-sm">Grow your library</p>
          </div>
        </motion.button>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold">Recent Progress</h2>
        <div className="glass rounded-3xl p-6 h-48 flex items-center justify-center text-white/40 italic">
          Progress chart coming soon...
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, delay }: { icon: React.ReactNode, label: string, value: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="glass p-4 rounded-2xl space-y-2"
    >
      <div className="p-2 bg-white/5 w-fit rounded-lg">
        {icon}
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-white/40 font-bold">{label}</p>
        <p className="text-xl font-display font-bold">{value}</p>
      </div>
    </motion.div>
  );
}
