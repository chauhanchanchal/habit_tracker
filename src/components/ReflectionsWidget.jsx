import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Save, CheckCircle2, Award, Zap, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useHabits } from '../context/HabitContext';

const MOODS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '🤩', label: 'Excited' },
  { emoji: '🧘', label: 'Calm' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '😔', label: 'Low' },
];

export default function ReflectionsWidget() {
  const { currentMonth, currentYear, getReflection, updateReflection } = useHabits();
  const data = getReflection(currentYear, currentMonth);

  const [notes, setNotes] = useState(data.notes || '');
  const [wins, setWins] = useState(data.wins || '');
  const [lessons, setLessons] = useState(data.lessons || '');
  const [goals, setGoals] = useState(data.goals || '');
  const [mood, setMood] = useState(data.mood || '😊');
  const [isSaving, setIsSaving] = useState(false);

  // Sync state with current selected month/year
  useEffect(() => {
    setNotes(data.notes || '');
    setWins(data.wins || '');
    setLessons(data.lessons || '');
    setGoals(data.goals || '');
    setMood(data.mood || '😊');
  }, [currentMonth, currentYear, data.notes, data.wins, data.lessons, data.goals, data.mood]);

  // Autosave setup (debounce)
  const saveTimeoutRef = useRef(null);

  const triggerAutosave = (updatedFields) => {
    setIsSaving(true);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    saveTimeoutRef.current = setTimeout(() => {
      updateReflection(currentYear, currentMonth, {
        notes,
        wins,
        lessons,
        goals,
        mood,
        ...updatedFields
      });
      setIsSaving(false);
    }, 800);
  };

  const handleTextChange = (field, value) => {
    if (field === 'notes') setNotes(value);
    if (field === 'wins') setWins(value);
    if (field === 'lessons') setLessons(value);
    if (field === 'goals') setGoals(value);

    triggerAutosave({ [field]: value });
  };

  const handleMoodSelect = (selectedMood) => {
    setMood(selectedMood);
    triggerAutosave({ mood: selectedMood });
    
    // Tiny confetti pop for mood select
    confetti({
      particleCount: 15,
      spread: 20,
      origin: { y: 0.8 }
    });
  };

  const handleCelebrateWins = () => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#5c7cfa', '#cc5de8', '#f06595', '#51cf66']
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Reflection and Mood Panel */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-[var(--color-card-light)] dark:bg-[var(--color-card-dark)] p-6 rounded-3xl border border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500/10" />
                Monthly Mood & Reflection
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Reflect on your growth and state of mind
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {isSaving ? (
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Saving...
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Synced
                </span>
              )}
            </div>
          </div>

          {/* Mood Selector */}
          <div className="mb-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Overall Mood of the Month
            </label>
            <div className="flex gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.label}
                  onClick={() => handleMoodSelect(m.emoji)}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all ${
                    mood === m.emoji
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 scale-105 shadow-sm'
                      : 'border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <span className="text-2xl mb-1">{m.emoji}</span>
                  <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {/* Wins */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center justify-between">
                <span>Biggest Wins</span>
                <button
                  onClick={handleCelebrateWins}
                  className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                >
                  🎉 Celebrate Wins
                </button>
              </label>
              <textarea
                value={wins}
                onChange={(e) => handleTextChange('wins', e.target.value)}
                placeholder="What did you achieve? Write your highlights..."
                className="w-full reflection-textarea px-4 py-3 rounded-xl border border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] bg-slate-50/50 dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 text-sm"
              />
            </div>

            {/* Lessons */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Lessons & Improvements
              </label>
              <textarea
                value={lessons}
                onChange={(e) => handleTextChange('lessons', e.target.value)}
                placeholder="What challenges did you face? What did you learn?"
                className="w-full reflection-textarea px-4 py-3 rounded-xl border border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] bg-slate-50/50 dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Goals & General Notes */}
      <div className="space-y-6">
        {/* Goals widget */}
        <div className="bg-[var(--color-card-light)] dark:bg-[var(--color-card-dark)] p-6 rounded-3xl border border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-500" />
            Core Focus & Goals
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            List target milestones for this month
          </p>

          <textarea
            value={goals}
            onChange={(e) => handleTextChange('goals', e.target.value)}
            placeholder="• Walk 10,000 steps daily&#10;• Finish reading Atomic Habits&#10;• Drink 3L water daily"
            className="w-full h-44 px-4 py-3 rounded-xl border border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] bg-slate-50/50 dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 text-sm font-mono"
          />
        </div>

        {/* General Notes widget */}
        <div className="bg-[var(--color-card-light)] dark:bg-[var(--color-card-dark)] p-6 rounded-3xl border border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            General Notes
          </h3>
          <textarea
            value={notes}
            onChange={(e) => handleTextChange('notes', e.target.value)}
            placeholder="Jot down quick reminders, brain dumps, or ideas here..."
            className="w-full h-32 px-4 py-3 rounded-xl border border-[var(--color-border-light)] dark:border-[var(--color-border-dark)] bg-slate-50/50 dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
