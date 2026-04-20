import React from 'react';
import { Home, Book, Play, BarChart2, Settings } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'vocabulary', label: 'Words', icon: Book },
    { id: 'quiz', label: 'Practice', icon: Play },
    { id: 'stats', label: 'Stats', icon: BarChart2 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2 md:top-0 md:bottom-auto md:pt-6 md:pb-2">
      <div className="mx-auto max-w-lg glass rounded-2xl p-2 flex justify-around items-center md:max-w-2xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-300",
                isActive 
                  ? "bg-uz-blue text-white shadow-[0_0_20px_rgba(0,153,181,0.4)]" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium uppercase tracking-wider md:text-xs">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
