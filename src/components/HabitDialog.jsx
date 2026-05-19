import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus } from 'lucide-react';
import { CATEGORIES } from '../data/categories';

const POPULAR_ICONS = ['⚡', '🏋️', '📘', '🧠', '💚', '✨', '💧', '🥗', '🧘', '🚶', '🍎', '💤', '✍️', '💡', '⏰'];

export default function HabitDialog({ isOpen, onClose, onSave, onDelete, habit }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [icon, setIcon] = useState(CATEGORIES[0].icon);

  useEffect(() => {
    if (habit) {
      setName(habit.name || '');
      setCategory(habit.category || CATEGORIES[0].id);
      setIcon(habit.icon || CATEGORIES[0].icon);
    } else {
      setName('');
      setCategory(CATEGORIES[0].id);
      setIcon(CATEGORIES[0].icon);
    }
  }, [habit, isOpen]);

  const handleCategoryChange = (catId) => {
    setCategory(catId);
    const selected = CATEGORIES.find(c => c.id === catId);
    if (selected) {
      setIcon(selected.icon);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), category, icon });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/50 dark:bg-black/75 backdrop-blur-sm"
          />

          {/* Dialog Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md bg-white dark:bg-[#1a1b2e] rounded-none p-6 border border-slate-200 dark:border-slate-800/80 shadow-xl z-10 animate-fade-in"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-bold text-slate-850 dark:text-slate-105 uppercase tracking-wider">
                {habit ? 'Edit Habit' : 'Create Habit'}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-none hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 dark:text-slate-400 border-none bg-transparent cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Habit Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read class notes..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-none border border-slate-250 dark:border-slate-750 bg-slate-55 dark:bg-slate-900/40 text-slate-800 dark:text-slate-205 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all text-xs"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Category
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.id)}
                      className={`flex items-center justify-center gap-1 py-1.5 rounded-none border text-[10px] font-bold transition-all cursor-pointer ${
                        category === cat.id
                          ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-650 dark:text-indigo-400'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon Selector */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Choose Icon
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-none max-h-[90px] overflow-y-auto">
                  {POPULAR_ICONS.map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setIcon(i)}
                      className={`w-7 h-7 rounded-none flex items-center justify-center text-sm hover:bg-white dark:hover:bg-slate-800 border border-transparent cursor-pointer ${
                        icon === i 
                          ? 'border-indigo-500 bg-white dark:bg-slate-800 shadow-sm' 
                          : ''
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-805">
                {habit && (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(habit.id);
                      onClose();
                    }}
                    className="flex items-center justify-center gap-1 py-2 px-3 rounded-none border border-red-200 dark:border-red-500/20 text-red-655 hover:bg-red-55 dark:hover:bg-red-500/10 transition-colors text-xs font-bold cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                )}
                
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 rounded-none bg-indigo-600 hover:bg-indigo-550 text-white font-bold text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{habit ? 'Save' : 'Create'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
