import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, Sparkles, Loader2 } from 'lucide-react';
import { Word, Folder, Difficulty } from '../types';
import { cn } from '../lib/utils';
import { geminiService } from '../services/geminiService';

interface WordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (word: Partial<Word>) => void;
  folders: Folder[];
  initialWord?: Word | null;
}

export default function WordModal({ isOpen, onClose, onSave, folders, initialWord }: WordModalProps) {
  const [english, setEnglish] = useState('');
  const [uzbek, setUzbek] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [description, setDescription] = useState('');
  const [example, setExample] = useState('');
  const [folderId, setFolderId] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (initialWord) {
      setEnglish(initialWord.english);
      setUzbek(initialWord.uzbek);
      setPhonetic(initialWord.phonetic || '');
      setDescription(initialWord.description || '');
      setExample(initialWord.example || '');
      setFolderId(initialWord.folderId);
      setDifficulty(initialWord.difficulty);
    } else {
      setEnglish('');
      setUzbek('');
      setPhonetic('');
      setDescription('');
      setExample('');
      setFolderId(folders[0]?.id || '');
      setDifficulty('Medium');
    }
  }, [initialWord, folders, isOpen]);

  const handleGenerateAI = async () => {
    if (!english) {
      alert('Please enter an English word first');
      return;
    }
    setIsGenerating(true);
    try {
      const details = await geminiService.generateWordDetails(english);
      setDescription(details.description);
      setExample(details.example);
      setPhonetic(details.phonetic);
    } catch (error) {
      alert('Failed to generate details. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      english,
      uzbek,
      phonetic,
      description,
      example,
      folderId,
      difficulty,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg glass rounded-[2.5rem] p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-display font-bold">{initialWord ? 'Edit Word' : 'Add New Word'}</h2>
              <button onClick={onClose} className="p-2 text-white/40 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-2">English</label>
                  <div className="relative">
                    <input 
                      required
                      type="text"
                      value={english}
                      onChange={(e) => setEnglish(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-uz-blue/50 transition-all pr-12"
                      placeholder="e.g. Apple"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateAI}
                      disabled={isGenerating || !english}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-uz-blue hover:bg-uz-blue/10 rounded-xl transition-all disabled:opacity-50"
                      title="Generate with AI"
                    >
                      {isGenerating ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-2">Uzbek</label>
                  <input 
                    required
                    type="text"
                    value={uzbek}
                    onChange={(e) => setUzbek(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-uz-blue/50 transition-all"
                    placeholder="e.g. Olma"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-2">Phonetic Reading (American)</label>
                <input 
                  type="text"
                  value={phonetic}
                  onChange={(e) => setPhonetic(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-uz-blue/50 transition-all"
                  placeholder="e.g. a - pl"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-2">Description / Definition</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-uz-blue/50 transition-all h-24 resize-none"
                  placeholder="A round fruit with red or green skin..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-2">Example Sentence</label>
                <input 
                  type="text"
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-uz-blue/50 transition-all"
                  placeholder="I eat an apple every day."
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-2">Folder</label>
                  <select 
                    value={folderId}
                    onChange={(e) => setFolderId(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-uz-blue/50 transition-all appearance-none"
                  >
                    {folders.map(f => (
                      <option key={f.id} value={f.id} className="bg-[#1a1a1a]">{f.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-2">Difficulty</label>
                  <div className="flex gap-2">
                    {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={cn(
                          "flex-1 py-3 rounded-xl border text-xs font-bold transition-all",
                          difficulty === d 
                            ? (d === 'Easy' ? "bg-uz-green border-uz-green text-white" : d === 'Medium' ? "bg-uz-blue border-uz-blue text-white" : "bg-uz-red border-uz-red text-white")
                            : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                        )}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full uz-gradient py-5 rounded-2xl font-bold text-xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Save size={24} />
                <span>{initialWord ? 'Update Word' : 'Save Word'}</span>
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
