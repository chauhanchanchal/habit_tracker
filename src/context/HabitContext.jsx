import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

const HabitContext = createContext();

const STORAGE_KEY_DAILY = 'habitflow-excel-daily-v3';
const STORAGE_KEY_WEEKLY = 'habitflow-excel-weekly-v3';
const STORAGE_KEY_MONTHLY = 'habitflow-excel-monthly-v3';
const STORAGE_KEY_AFFIRMATION = 'habitflow-excel-affirmation-v3';
const STORAGE_KEY_REFLECTION = 'habitflow-excel-reflection-v3';

// Helper to generate mock daily completions (always 1 for checked)
function generateMockDailyCompletions(year, month, probability) {
  return {};
}

// Initial Daily Study Habits is blank
const INITIAL_DAILY_HABITS = (y, m) => [];

const INITIAL_WEEKLY_HABITS = (y, m) => [];

const INITIAL_MONTHLY_HABITS = (y, m) => [];

export function HabitProvider({ children }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  // State with Array checking guards
  const [dailyHabits, setDailyHabits] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DAILY);
      const parsed = saved ? JSON.parse(saved) : null;
      
      // Override target values to 1 in case of stale cache
      if (Array.isArray(parsed)) {
        return parsed.map(h => ({ ...h, target: 1 }));
      }
      return INITIAL_DAILY_HABITS(today.getFullYear(), today.getMonth());
    } catch {
      return INITIAL_DAILY_HABITS(today.getFullYear(), today.getMonth());
    }
  });

  const [weeklyHabits, setWeeklyHabits] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_WEEKLY);
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : INITIAL_WEEKLY_HABITS(today.getFullYear(), today.getMonth());
    } catch {
      return INITIAL_WEEKLY_HABITS(today.getFullYear(), today.getMonth());
    }
  });

  const [monthlyHabits, setMonthlyHabits] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MONTHLY);
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : INITIAL_MONTHLY_HABITS(today.getFullYear(), today.getMonth());
    } catch {
      return INITIAL_MONTHLY_HABITS(today.getFullYear(), today.getMonth());
    }
  });

  const [affirmationText, setAffirmationText] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AFFIRMATION);
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });

  const [reflectionText, setReflectionText] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REFLECTION);
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DAILY, JSON.stringify(dailyHabits));
  }, [dailyHabits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_WEEKLY, JSON.stringify(weeklyHabits));
  }, [weeklyHabits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MONTHLY, JSON.stringify(monthlyHabits));
  }, [monthlyHabits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_AFFIRMATION, JSON.stringify(affirmationText));
  }, [affirmationText]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_REFLECTION, JSON.stringify(reflectionText));
  }, [reflectionText]);

  // Actions
  const toggleDailyDay = useCallback((habitId, year, month, day) => {
    const key = `${year}-${month}-${day}`;
    setDailyHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      const completions = { ...h.completions };
      const currentVal = completions[key] || 0;

      if (currentVal >= 1) {
        delete completions[key];
      } else {
        completions[key] = 1; // Set fully complete
      }
      return { ...h, completions };
    }));
  }, []);

  const setDailyDayCount = useCallback((habitId, year, month, day, count) => {
    const key = `${year}-${month}-${day}`;
    setDailyHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      const completions = { ...h.completions };
      const safeCount = Math.max(0, Math.min(count, 1));

      if (safeCount === 0) {
        delete completions[key];
      } else {
        completions[key] = safeCount;
      }
      return { ...h, completions };
    }));
  }, []);

  const addDailyHabit = useCallback((name, category, icon) => {
    const newHabit = {
      id: uuidv4(),
      name,
      category,
      icon,
      target: 1,
      createdAt: new Date().toISOString(),
      completions: {}
    };
    setDailyHabits(prev => [...prev, newHabit]);
  }, []);

  const editDailyHabit = useCallback((id, updates) => {
    setDailyHabits(prev => prev.map(h => h.id === id ? { 
      ...h, 
      ...updates,
      target: 1
    } : h));
  }, []);

  const deleteDailyHabit = useCallback((id) => {
    setDailyHabits(prev => prev.filter(h => h.id !== id));
  }, []);

  const clearAllDailyHabits = useCallback(() => {
    setDailyHabits([]);
  }, []);

  // Clear Checkboxes / Monthly Reset Action
  const resetMonthlyCheckins = useCallback((year, month) => {
    // 1. Reset daily completions
    setDailyHabits(prev => prev.map(h => {
      const completions = { ...h.completions };
      Object.keys(completions).forEach(key => {
        const [kYear, kMonth] = key.split('-');
        if (parseInt(kYear) === year && parseInt(kMonth) === month) {
          delete completions[key];
        }
      });
      return { ...h, completions };
    }));

    // 2. Reset weekly checks
    setWeeklyHabits(prev => prev.map(w => {
      if (w.year === year && w.month === month) {
        return { ...w, checked: false };
      }
      return w;
    }));

    // 3. Reset monthly checks
    setMonthlyHabits(prev => prev.map(m => {
      if (m.year === year && m.month === month) {
        return { ...m, checked: false };
      }
      return m;
    }));
  }, []);

  // Weekly Goals Actions
  const toggleWeeklyGoal = useCallback((goalId) => {
    setWeeklyHabits(prev => prev.map(g => g.id === goalId ? { ...g, checked: !g.checked } : g));
  }, []);

  const updateWeeklyGoalText = useCallback((goalId, text) => {
    setWeeklyHabits(prev => prev.map(g => g.id === goalId ? { ...g, text } : g));
  }, []);

  const addWeeklyGoal = useCallback((year, month, weekIndex, text = '') => {
    const newGoal = {
      id: uuidv4(),
      year,
      month,
      weekIndex,
      text,
      checked: false
    };
    setWeeklyHabits(prev => [...prev, newGoal]);
  }, []);

  const deleteWeeklyGoal = useCallback((goalId) => {
    setWeeklyHabits(prev => prev.filter(g => g.id !== goalId));
  }, []);

  // Monthly Goals Actions
  const toggleMonthlyGoal = useCallback((goalId) => {
    setMonthlyHabits(prev => prev.map(g => g.id === goalId ? { ...g, checked: !g.checked } : g));
  }, []);

  const updateMonthlyGoalText = useCallback((goalId, text) => {
    setMonthlyHabits(prev => prev.map(g => g.id === goalId ? { ...g, text } : g));
  }, []);

  const addMonthlyGoal = useCallback((year, month, text = '') => {
    const newGoal = {
      id: uuidv4(),
      year,
      month,
      text,
      checked: false
    };
    setMonthlyHabits(prev => [...prev, newGoal]);
  }, []);

  const deleteMonthlyGoal = useCallback((goalId) => {
    setMonthlyHabits(prev => prev.filter(g => g.id !== goalId));
  }, []);

  // Affirmations & Reflections
  const getAffirmation = useCallback((year, month) => {
    const key = `${year}-${month}`;
    return affirmationText[key] !== undefined ? affirmationText[key] : '';
  }, [affirmationText]);

  const updateAffirmation = useCallback((year, month, text) => {
    const key = `${year}-${month}`;
    setAffirmationText(prev => ({ ...prev, [key]: text }));
  }, []);

  const getReflection = useCallback((year, month) => {
    const key = `${year}-${month}`;
    return reflectionText[key] !== undefined ? reflectionText[key] : '';
  }, [reflectionText]);

  const updateReflection = useCallback((year, month, text) => {
    const key = `${year}-${month}`;
    setReflectionText(prev => ({ ...prev, [key]: text }));
  }, []);

  return (
    <HabitContext.Provider value={{
      dailyHabits,
      weeklyHabits,
      monthlyHabits,
      currentMonth,
      currentYear,
      setCurrentMonth,
      setCurrentYear,
      toggleDailyDay,
      setDailyDayCount,
      addDailyHabit,
      editDailyHabit,
      deleteDailyHabit,
      clearAllDailyHabits,
      resetMonthlyCheckins,
      toggleWeeklyGoal,
      updateWeeklyGoalText,
      addWeeklyGoal,
      deleteWeeklyGoal,
      toggleMonthlyGoal,
      updateMonthlyGoalText,
      addMonthlyGoal,
      deleteMonthlyGoal,
      getAffirmation,
      updateAffirmation,
      getReflection,
      updateReflection
    }}>
      {children}
    </HabitContext.Provider>
  );
}

export function useHabits() {
  return useContext(HabitContext);
}
