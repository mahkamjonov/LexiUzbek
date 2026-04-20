import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Folder as FolderIcon, MoreVertical, Edit2, Trash2, CheckCircle, AlertCircle, ChevronDown, Download, Upload } from 'lucide-react';
import { Word, Folder } from '../types';
import { cn } from '../lib/utils';

interface VocabularyListProps {
  words: Word[];
  folders: Folder[];
  onAddWord: () => void;
  onEditWord: (word: Word) => void;
  onDeleteWord: (id: string) => void;
  onAddFolder: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function VocabularyList({ 
  words, 
  folders, 
  onAddWord, 
  onEditWord, 
  onDeleteWord, 
  onAddFolder,
  onExport,
  onImport
}: VocabularyListProps) {
  const [search, setSearch] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | 'ALL'>('ALL');
  const [filter, setFilter] = useState<'ALL' | 'MASTERED' | 'DIFFICULT'>('ALL');

  const filteredWords = words.filter(word => {
    const matchesSearch = word.english.toLowerCase().includes(search.toLowerCase()) || 
                         word.uzbek.toLowerCase().includes(search.toLowerCase());
    const matchesFolder = selectedFolderId === 'ALL' || word.folderId === selectedFolderId;
    const matchesFilter = filter === 'ALL' || 
                         (filter === 'MASTERED' && word.mastered) || 
                         (filter === 'DIFFICULT' && word.isDifficult);
    return matchesSearch && matchesFolder && matchesFilter;
  });

  return (
    <div className="space-y-6 pb-24">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-display font-bold">My Vocabulary</h1>
        <div className="flex gap-2">
          <button onClick={onExport} className="glass p-2 rounded-xl hover:text-uz-blue transition-colors" title="Export JSON">
            <Download size={20} />
          </button>
          <label className="glass p-2 rounded-xl hover:text-uz-blue transition-colors cursor-pointer" title="Import JSON">
            <Upload size={20} />
            <input type="file" accept=".json" onChange={onImport} className="hidden" />
          </label>
          <button onClick={onAddFolder} className="glass p-2 rounded-xl hover:text-uz-blue transition-colors" title="Add Folder">
            <FolderIcon size={20} />
          </button>
          <button onClick={onAddWord} className="uz-gradient px-4 py-2 rounded-xl flex items-center gap-2 font-bold">
            <Plus size={20} />
            <span>Add Word</span>
          </button>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-[250px_1fr]">
        {/* Sidebar / Folders */}
        <aside className="space-y-4">
          <div className="glass p-4 rounded-2xl space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 px-2">Folders</h3>
            <button 
              onClick={() => setSelectedFolderId('ALL')}
              className={cn(
                "w-full text-left px-3 py-2 rounded-xl transition-all",
                selectedFolderId === 'ALL' ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5"
              )}
            >
              All Words
            </button>
            {folders.map(folder => (
              <button 
                key={folder.id}
                onClick={() => setSelectedFolderId(folder.id)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-xl transition-all flex items-center gap-2",
                  selectedFolderId === folder.id ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5"
                )}
              >
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: folder.color }} />
                {folder.name}
              </button>
            ))}
          </div>

          <div className="glass p-4 rounded-2xl space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 px-2">Filter</h3>
            {(['ALL', 'MASTERED', 'DIFFICULT'] as const).map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-xl transition-all capitalize",
                  filter === f ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5"
                )}
              >
                {f.toLowerCase()}
              </button>
            ))}
          </div>
        </aside>

        {/* Main Content / Search + List */}
        <main className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
            <input 
              type="text"
              placeholder="Search words..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full glass pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-uz-blue/50 transition-all"
            />
          </div>

          <div className="grid gap-3">
            <AnimatePresence mode="popLayout">
              {filteredWords.map(word => (
                <motion.div
                  key={word.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass p-4 rounded-2xl flex items-center justify-between group hover:border-white/20 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-2 rounded-xl",
                      word.mastered ? "bg-uz-green/20 text-uz-green" : 
                      word.isDifficult ? "bg-uz-red/20 text-uz-red" : "bg-white/5 text-white/40"
                    )}>
                      {word.mastered ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg flex items-center gap-2">
                        {word.english}
                        {word.phonetic && (
                          <span className="text-xs font-normal text-white/40">[{word.phonetic}]</span>
                        )}
                      </h4>
                      <p className="text-white/60 text-sm">{word.uzbek}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="hidden md:flex items-center gap-2 mr-4">
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase",
                        word.difficulty === 'Easy' ? "bg-uz-green/10 text-uz-green" :
                        word.difficulty === 'Medium' ? "bg-uz-blue/10 text-uz-blue" : "bg-uz-red/10 text-uz-red"
                      )}>
                        {word.difficulty}
                      </span>
                    </div>
                    <button 
                      onClick={() => onEditWord(word)}
                      className="p-2 text-white/40 hover:text-white transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => onDeleteWord(word.id)}
                      className="p-2 text-white/40 hover:text-uz-red transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredWords.length === 0 && (
              <div className="text-center py-12 text-white/40 italic">
                No words found matching your criteria.
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
