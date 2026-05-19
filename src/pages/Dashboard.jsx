import { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, 
  ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell
} from 'recharts';
import confetti from 'canvas-confetti';
import { useHabits } from '../context/HabitContext';
import { useTheme } from '../context/ThemeContext';
import { 
  getDaysInMonth, getDayName, calculateCompletionPercent, 
  calculateStreak, calculateTotalCompleted 
} from '../utils/helpers';
import ProgressRing from '../components/ProgressRing';
import { Edit, RefreshCw, Flame, Award, Trash2 } from 'lucide-react';
import HabitDialog from '../components/HabitDialog';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const { 
    dailyHabits, weeklyHabits, monthlyHabits, currentMonth, currentYear,
    toggleDailyDay, addDailyHabit, editDailyHabit, deleteDailyHabit, clearAllDailyHabits,
    resetMonthlyCheckins, toggleWeeklyGoal, updateWeeklyGoalText, addWeeklyGoal, deleteWeeklyGoal,
    toggleMonthlyGoal, updateMonthlyGoalText, addMonthlyGoal, deleteMonthlyGoal,
    getAffirmation, updateAffirmation, getReflection, updateReflection
  } = useHabits();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [milestoneToast, setMilestoneToast] = useState(null);

  const daysInMonth = useMemo(() => getDaysInMonth(currentYear, currentMonth), [currentYear, currentMonth]);
  const daysArray = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => i + 1), [daysInMonth]);

  // Premium Muted Pastel Accent Colors mapping to Weeks
  const weekPalette = [
    { label: 'Week 1', color: '#A5B4FC', glowClass: 'glow-check-lavender', lightColor: 'rgba(165, 180, 252, 0.05)' }, // Pastel Lavender Blue
    { label: 'Week 2', color: '#F9A8D4', glowClass: 'glow-check-pink', lightColor: 'rgba(249, 168, 212, 0.05)' }, // Pastel Pink
    { label: 'Week 3', color: '#86EFAC', glowClass: 'glow-check-green', lightColor: 'rgba(134, 239, 172, 0.05)' }, // Pastel Green
    { label: 'Week 4', color: '#FDE68A', glowClass: 'glow-check-yellow', lightColor: 'rgba(253, 230, 138, 0.05)' }, // Pastel Yellow
    { label: 'Week 5', color: '#67E8F9', glowClass: 'glow-check-cyan', lightColor: 'rgba(103, 232, 249, 0.05)' }  // Pastel Cyan
  ];

  const getWeekIndex = (day) => {
    if (day <= 7) return 0;
    if (day <= 14) return 1;
    if (day <= 21) return 2;
    if (day <= 28) return 3;
    return 4;
  };

  const dailyChartData = useMemo(() => {
    return daysArray.map(day => {
      let count = 0;
      dailyHabits.forEach(h => {
        const key = `${currentYear}-${currentMonth}-${day}`;
        const val = h.completions && h.completions[key];
        if (val === 1 || val === true) {
          count++;
        }
      });
      return {
        day,
        count
      };
    });
  }, [dailyHabits, currentYear, currentMonth, daysArray]);

  const totalDailyPossibleCompletions = useMemo(() => {
    return dailyHabits.length * daysInMonth;
  }, [dailyHabits, daysInMonth]);

  const totalDailyCompleted = useMemo(() => {
    let count = 0;
    dailyHabits.forEach(h => {
      daysArray.forEach(d => {
        const key = `${currentYear}-${currentMonth}-${d}`;
        const val = h.completions && h.completions[key];
        if (val === 1 || val === true) {
          count++;
        }
      });
    });
    return count;
  }, [dailyHabits, currentYear, currentMonth, daysArray]);

  const dailyProgressPercent = useMemo(() => {
    if (totalDailyPossibleCompletions === 0) return 0;
    return (totalDailyCompleted / totalDailyPossibleCompletions) * 100;
  }, [totalDailyCompleted, totalDailyPossibleCompletions]);

  const weeklyCompletionStats = useMemo(() => {
    const stats = [
      { total: 0, completed: 0 },
      { total: 0, completed: 0 },
      { total: 0, completed: 0 },
      { total: 0, completed: 0 },
      { total: 0, completed: 0 }
    ];

    daysArray.forEach(day => {
      const weekIdx = getWeekIndex(day);
      dailyHabits.forEach(h => {
        stats[weekIdx].total++;
        const key = `${currentYear}-${currentMonth}-${day}`;
        const val = h.completions && h.completions[key];
        if (val === 1 || val === true) {
          stats[weekIdx].completed++;
        }
      });
    });

    return stats.map((w, index) => {
      const percent = w.total > 0 ? (w.completed / w.total) * 100 : 0;
      return {
        ...w,
        percent,
        label: `week ${index + 1}`
      };
    });
  }, [dailyHabits, currentYear, currentMonth, daysArray]);

  const activeStreaks = useMemo(() => {
    return dailyHabits.map(h => {
      const streak = calculateStreak(h.completions || {}, currentYear, currentMonth, 1);
      return {
        id: h.id,
        name: h.name,
        icon: h.icon,
        streak
      };
    }).sort((a, b) => b.streak - a.streak);
  }, [dailyHabits, currentYear, currentMonth]);

  const currentMonthWeeklyGoals = useMemo(() => {
    return weeklyHabits.filter(g => g.year === currentYear && g.month === currentMonth);
  }, [weeklyHabits, currentYear, currentMonth]);

  const weeklyHabitsStats = useMemo(() => {
    const total = currentMonthWeeklyGoals.length;
    const completed = currentMonthWeeklyGoals.filter(g => g.checked).length;
    const percent = total > 0 ? (completed / total) * 100 : 0;
    return { total, completed, percent };
  }, [currentMonthWeeklyGoals]);

  const currentMonthGoals = useMemo(() => {
    return monthlyHabits.filter(g => g.year === currentYear && g.month === currentMonth);
  }, [monthlyHabits, currentYear, currentMonth]);

  const monthlyHabitsStats = useMemo(() => {
    const total = currentMonthGoals.length;
    const completed = currentMonthGoals.filter(g => g.checked).length;
    const percent = total > 0 ? (completed / total) * 100 : 0;
    return { total, completed, percent };
  }, [currentMonthGoals]);

  const weeklyProgressChartData = useMemo(() => {
    return [0, 1, 2, 3, 4].map(wIndex => {
      const goals = currentMonthWeeklyGoals.filter(g => g.weekIndex === wIndex);
      const total = goals.length;
      const completed = goals.filter(g => g.checked).length;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        name: `w${wIndex + 1}`,
        progress: rate,
        color: weekPalette[wIndex].color
      };
    });
  }, [currentMonthWeeklyGoals]);

  const handleOpenEdit = (habit) => {
    setSelectedHabit(habit);
    setDialogOpen(true);
  };

  const handleOpenCreate = () => {
    setSelectedHabit(null);
    setDialogOpen(true);
  };

  const handleSaveHabit = (data) => {
    if (selectedHabit) {
      editDailyHabit(selectedHabit.id, data);
    } else {
      addDailyHabit(data.name, data.category, data.icon);
    }
  };

  const handleCellClick = (habit, day) => {
    const dayKey = `${currentYear}-${currentMonth}-${day}`;
    const currentCount = habit.completions?.[dayKey] || 0;
    const isChecking = !currentCount;

    toggleDailyDay(habit.id, currentYear, currentMonth, day);
    
    if (isChecking) {
      const tempCompletions = { ...habit.completions, [dayKey]: 1 };
      const newStreak = calculateStreak(tempCompletions, currentYear, currentMonth, 1);
      if (newStreak > 0 && newStreak % 7 === 0) {
        triggerMilestoneReward(habit.name, newStreak);
      }
    }
  };

  const triggerMilestoneReward = (habitName, streak) => {
    confetti({
      particleCount: 80,
      spread: 60,
      colors: ['#F9A8D4', '#A5B4FC', '#86EFAC', '#67E8F9'],
      origin: { y: 0.7 }
    });
    setMilestoneToast({ name: habitName, streak });
    setTimeout(() => {
      setMilestoneToast(null);
    }, 3500);
  };

  const handleResetConfirm = () => {
    resetMonthlyCheckins(currentYear, currentMonth);
    setResetConfirmOpen(false);
  };

  const handleClearConfirm = () => {
    clearAllDailyHabits();
    setClearConfirmOpen(false);
  };

  return (
    <div className="space-y-12 animate-fade-in relative">
      
      {/* Milestone Toast banner */}
      <AnimatePresence>
        {milestoneToast && (
          <motion.div 
            initial={{ opacity: 0, y: -30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-[#121421] text-[#e2e8f0] px-5 py-2.5 rounded-none shadow-[0_15px_35px_rgba(0,0,0,0.4)] border border-white/5 flex items-center gap-2.5 text-[10px] font-bold tracking-widest uppercase font-sans"
          >
            <Flame className="w-3.5 h-3.5 text-[#F9A8D4] fill-[#F9A8D4]/10 animate-pulse" />
            <span>Cozy Milestone: {milestoneToast.streak} Days completed on "{milestoneToast.name}"!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. CINEMATIC HERO CHART CARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 planner-card p-8 rounded-none relative overflow-hidden">
        
        {/* Floating background gradient glow for the chart card */}
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 rounded-none bg-[#A5B4FC]/3 blur-[80px] pointer-events-none" />

        {/* Calm curved line graph */}
        <div className="lg:col-span-8 flex flex-col h-64 justify-between z-10">
          <div>
            <span className="text-[8px] font-black text-[#A5B4FC]/80 tracking-widest uppercase">
              Rhythm Chart
            </span>
            <h3 className="text-[13px] font-medium text-slate-400 mt-1">
              Monthly completion trends
            </h3>
          </div>
          
          <div className="flex-1 min-h-0 mt-4 relative">
            {/* Ambient blur behind graph path */}
            <div className="absolute inset-0 bg-[#A5B4FC]/1 blur-[35px] pointer-events-none" />
            
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyChartData} margin={{ top: 10, right: 10, left: -35, bottom: 0 }}>
                <defs>
                  <linearGradient id="softAestheticGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A5B4FC" stopOpacity={0.12}/>
                    <stop offset="95%" stopColor="#A5B4FC" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" fontSize={8} tickLine={false} axisLine={false} stroke="#545870" />
                <YAxis fontSize={8} tickLine={false} axisLine={false} stroke="#545870" allowDecimals={false} />
                <RechartsTooltip 
                  contentStyle={{
                    backgroundColor: '#121421',
                    borderRadius: '0px',
                    color: '#e2e8f0',
                    border: '1px solid rgba(255,255,255,0.03)',
                    fontSize: '10px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#A5B4FC" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#softAestheticGradient)"
                  dot={{ r: 2, stroke: '#A5B4FC', strokeWidth: 1, fill: '#070b17' }}
                  activeDot={{ r: 4, stroke: '#A5B4FC', strokeWidth: 1.5, fill: '#070b17' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Muted Circular stats & lists */}
        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-6 justify-between lg:pl-8 lg:border-l border-white/5 z-10">
          
          <div className="flex items-center gap-5">
            <ProgressRing 
              percent={dailyProgressPercent} 
              size={72} 
              strokeWidth={5} 
              primaryColor="#F9A8D4" 
              secondaryColor="rgba(249, 168, 212, 0.03)"
              textColor="text-[#e2e8f0] text-lg font-light"
            />
            <div className="space-y-0.5">
              <span className="text-[8px] font-black text-slate-500 tracking-wider uppercase block">
                Completion Rate
              </span>
              <span className="text-lg font-semibold text-white block">
                {dailyProgressPercent.toFixed(0)}% Finished
              </span>
              <span className="text-[10px] text-slate-400 block font-medium">
                {totalDailyCompleted} / {totalDailyPossibleCompletions} tasks logged
              </span>
            </div>
          </div>

          <div className="space-y-3.5 flex-1 lg:mt-4">
            <span className="text-[8px] font-black text-[#A5B4FC]/80 tracking-wider uppercase block pb-2 border-b border-white/5">
              Streaks Leaderboard
            </span>
            <div className="space-y-2.5 max-h-[90px] overflow-y-auto pr-1">
              {activeStreaks.slice(0, 3).map((s) => (
                <div key={s.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-sm shrink-0">{s.icon}</span>
                    <span className="font-semibold text-slate-300 truncate text-[11px]">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-1 font-bold text-[#F9A8D4]">
                    <Flame className="w-3.5 h-3.5 fill-[#F9A8D4]/5" />
                    <span>{s.streak}d</span>
                  </div>
                </div>
              ))}
              {activeStreaks.length === 0 && (
                <span className="text-[10px] text-slate-500 italic block py-1">No habits active.</span>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* 2. DYNAMIC WEEKLY PROGRESS SUMMARY ROW */}
      <div className="planner-card rounded-none overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-5">
          {weeklyCompletionStats.map((week, idx) => (
            <div 
              key={idx} 
              className={`p-5 flex items-center gap-4 hover:bg-white/[0.01] transition-colors duration-300 border-white/5 ${
                idx % 2 === 0 ? 'border-r' : ''
              } ${
                idx < 4 ? 'border-b md:border-b-0' : ''
              } ${
                idx < 4 ? 'md:border-r' : ''
              }`}
            >
              <ProgressRing 
                percent={week.percent} 
                size={42} 
                strokeWidth={4} 
                primaryColor={weekPalette[idx].color} 
                secondaryColor={weekPalette[idx].lightColor}
                textColor="text-[9px] font-black text-slate-400"
              />
              <div className="leading-tight">
                <span className="text-[7.5px] font-black text-slate-500 tracking-wider uppercase block">
                  {weekPalette[idx].label}
                </span>
                <span className="text-xs font-bold text-slate-300 block mt-0.5">
                  {week.completed} / {week.total}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. DAILY HABITS GRID (Spacious, Breathable Minimal Planner) */}
      <div className="planner-card rounded-none overflow-hidden">
        
        {/* Planner Header Action Controls */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 px-4 sm:px-8 py-5 border-b border-white/5 bg-white/[0.01]">
          <div>
            <span className="text-[9px] font-black tracking-widest text-[#A5B4FC]/80 uppercase block">
              Daily Checklist Tracker
            </span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              onClick={() => setClearConfirmOpen(true)}
              className="text-[9px] font-bold text-red-400/80 hover:text-red-400 border-none bg-transparent cursor-pointer font-sans transition-colors"
            >
              Clear Habits
            </button>
            <button
              onClick={() => setResetConfirmOpen(true)}
              className="text-[9px] font-bold text-orange-400/80 hover:text-orange-400 border-none bg-transparent cursor-pointer font-sans transition-colors font-semibold"
            >
              Reset Month
            </button>
            <button
              onClick={handleOpenCreate}
              className="text-[9px] font-black text-[#A5B4FC] hover:underline border-none bg-transparent cursor-pointer font-sans transition-colors"
            >
              + Add Habit
            </button>
          </div>
        </div>

        {/* Table scroll box */}
        <div className="overflow-auto max-h-[500px]">
          <table className="w-full border-separate border-spacing-0">
            <thead>
              {/* TOP ROW: Week 1, Week 2, Week 3, Week 4, Week 5 */}
              <tr className="border-b border-white/5 h-6">
                <th className="bg-[#070b17] sticky left-0 top-0 z-30 border-r border-white/3 w-[140px] min-w-[140px] md:w-[220px] md:min-w-[220px] h-6" />
                <th colSpan={7} className="text-center text-[7.5px] font-black uppercase tracking-widest text-slate-500 border-b border-white/5 h-6 leading-6 bg-[#070b17] sticky top-0 z-20">
                  Week 1
                </th>
                <th colSpan={7} className="text-center text-[7.5px] font-black uppercase tracking-widest text-slate-500 border-b border-white/5 h-6 leading-6 bg-[#070b17] sticky top-0 z-20">
                  Week 2
                </th>
                <th colSpan={7} className="text-center text-[7.5px] font-black uppercase tracking-widest text-slate-500 border-b border-white/5 h-6 leading-6 bg-[#070b17] sticky top-0 z-20">
                  Week 3
                </th>
                <th colSpan={7} className="text-center text-[7.5px] font-black uppercase tracking-widest text-slate-500 border-b border-white/5 h-6 leading-6 bg-[#070b17] sticky top-0 z-20">
                  Week 4
                </th>
                {daysInMonth > 28 && (
                  <th colSpan={daysInMonth - 28} className="text-center text-[7.5px] font-black uppercase tracking-widest text-slate-500 border-b border-white/5 h-6 leading-6 bg-[#070b17] sticky top-0 z-20">
                    Week 5
                  </th>
                )}
                <th colSpan={3} className="bg-[#070b17] sticky top-0 z-20 h-6" />
              </tr>
              <tr className="border-b border-white/5">
                <th className="px-3 md:px-6 py-5 text-left text-[8px] font-black text-slate-500 uppercase tracking-widest w-[140px] min-w-[140px] md:w-[220px] md:min-w-[220px] sticky left-0 top-[24px] bg-[#070b17] z-30 border-r border-white/3 border-b border-white/5">
                  <div className="flex items-center justify-between">
                    <span>Habit Tracker</span>
                    <button
                      onClick={handleOpenCreate}
                      className="text-[7.5px] bg-white/5 hover:bg-white/10 text-[#A5B4FC] px-2 py-1 rounded-none border border-white/5 uppercase font-black tracking-widest cursor-pointer mr-1"
                    >
                      + Add
                    </button>
                  </div>
                </th>
                
                {daysArray.map((day) => {
                  const weekIdx = getWeekIndex(day);
                  const weekConf = weekPalette[weekIdx];
                  return (
                    <th
                      key={day}
                      className="px-0.5 py-5 text-center min-w-[32px] sticky top-[24px] bg-[#070b17] z-20 border-b border-white/5"
                    >
                      <span className="block text-[6.5px] font-black text-slate-600 uppercase tracking-wider">
                        {getDayName(currentYear, currentMonth, day - 1).substring(0, 1)}
                      </span>
                      <span className="block text-[10px] font-bold mt-0.5" style={{ color: weekConf.color }}>
                        {day}
                      </span>
                    </th>
                  );
                })}
                <th className="px-4 py-5 text-center text-[8px] font-black text-slate-500 uppercase tracking-widest sticky top-[24px] bg-[#070b17] z-20 border-b border-white/5">
                  %
                </th>
                <th className="px-4 py-5 text-center text-[8px] font-black text-slate-500 uppercase tracking-widest sticky top-[24px] bg-[#070b17] z-20 border-b border-white/5">
                  Total
                </th>
                <th className="px-4 py-5 text-center text-[8px] font-black text-slate-500 uppercase tracking-widest sticky top-[24px] bg-[#070b17] z-20 border-b border-white/5">
                  Streak
                </th>
              </tr>
            </thead>
            <tbody>
              {dailyHabits.map((habit) => {
                const completions = habit.completions || {};
                const pct = calculateCompletionPercent(completions, currentYear, currentMonth, 1);
                const totalDone = calculateTotalCompleted(completions, currentYear, currentMonth, 1);
                const maxStr = calculateStreak(completions, currentYear, currentMonth, 1);
                
                return (
                  <tr 
                    key={habit.id}
                    className="hover:bg-white/[0.005] transition-colors"
                  >
                    {/* Habit name header */}
                    <td className="px-3 md:px-6 py-5 sticky left-0 bg-[#121421] z-10 border-r border-white/3 border-b border-white/3 w-[140px] min-w-[140px] md:w-[220px] md:min-w-[220px]">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base shrink-0">{habit.icon}</span>
                          <div className="min-w-0 leading-none">
                            <span className="text-[11px] font-medium text-slate-200 truncate block">
                              {habit.name}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleOpenEdit(habit)}
                          className="text-slate-500 hover:text-slate-400 p-0 border-none bg-transparent cursor-pointer shrink-0 transition-colors"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
 
                    {/* Day cells (Using Dot-cell animation for minimal aesthetic empty layout) */}
                    {daysArray.map((day) => {
                      const dayKey = `${currentYear}-${currentMonth}-${day}`;
                      const currentCount = completions[dayKey] || 0;
                      const isChecked = currentCount >= 1;
                      const weekIdx = getWeekIndex(day);
                      const weekConf = weekPalette[weekIdx];
 
                      return (
                        <td 
                          key={day}
                          className="p-0 border-b border-white/3"
                        >
                          <div className="w-full h-full flex items-center justify-center p-0.5">
                            {isChecked ? (
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.92 }}
                                onClick={() => handleCellClick(habit, day)}
                                className={`dot-cell-active w-5.5 h-5.5 flex items-center justify-center text-xs font-black cursor-pointer transition-shadow duration-300 ${weekConf.glowClass}`}
                                style={{
                                  backgroundColor: weekConf.color,
                                  color: '#070b17'
                                }}
                              >
                                ✓
                              </motion.button>
                            ) : (
                              <button
                                onClick={() => handleCellClick(habit, day)}
                                className="dot-cell w-5.5 h-5.5"
                                title={`Day ${day}`}
                              />
                            )}
                          </div>
                        </td>
                      );
                    })}
 
                    {/* Right stats */}
                    <td className="px-3 py-5 text-center border-b border-white/3">
                      <span className="text-[10px] font-bold text-[#A5B4FC]">
                        {pct}%
                      </span>
                    </td>
                    <td className="px-3 py-5 text-center border-b border-white/3">
                      <span className="text-[10px] font-medium text-slate-400">
                        {totalDone}/{daysInMonth}
                      </span>
                    </td>
                    <td className="px-3 py-5 text-center border-b border-white/3">
                      <span className="inline-block px-1.5 py-0.5 rounded-none text-[9px] font-bold bg-[#F9A8D4]/5 text-[#F9A8D4]">
                        {maxStr}
                      </span>
                    </td>
 
                  </tr>
                );
              })}
 
              {/* Add habit footer template */}
              <tr className="hover:bg-white/[0.005] transition-colors">
                <td className="px-3 md:px-6 py-5 sticky left-0 bg-[#121421] z-10 border-r border-white/3 border-b border-white/3 w-[140px] min-w-[140px] md:w-[220px] md:min-w-[220px]">
                  <button
                    onClick={handleOpenCreate}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-[#A5B4FC]/80 hover:text-[#A5B4FC] hover:underline border-none bg-transparent cursor-pointer font-sans transition-colors w-full text-left"
                  >
                    <span className="hidden md:inline">+ Add New Custom Habit Record</span>
                    <span className="inline md:hidden">+ Add Habit</span>
                  </button>
                </td>
                {daysArray.map((day) => (
                  <td key={`empty-cell-${day}`} className="p-0 opacity-[0.02] bg-white border-b border-white/3" />
                ))}
                <td className="bg-white opacity-[0.02] border-b border-white/3" />
                <td className="bg-white opacity-[0.02] border-b border-white/3" />
                <td className="bg-white opacity-[0.02] border-b border-white/3" />
              </tr>
            </tbody>
          </table>
        </div>

      </div>

      {/* 4. WEEKLY GOALS CHECKLIST SECTION */}
      <div className="planner-card rounded-none overflow-hidden">
        
        <div className="bg-white/[0.01] px-10 py-7 flex justify-between items-center border-b border-white/5">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#A5B4FC]/85">
            WEEKLY PLAN CHECKLIST
          </span>
          <span className="text-[10px] font-medium text-slate-400 tracking-wider">
            {weeklyHabitsStats.completed} / {weeklyHabitsStats.total} Goals completed
          </span>
        </div>        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 p-6 md:p-10">
          
          {/* Top-Left: Circular progress container */}
          <div className="md:col-span-4 flex flex-col items-center justify-center p-8 bg-slate-900/40 rounded-none border border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-[#A5B4FC]/1 blur-[35px] pointer-events-none" />
            <ProgressRing
              percent={weeklyHabitsStats.percent}
              size={90}
              strokeWidth={6}
              primaryColor="#A5B4FC"
              secondaryColor="rgba(165, 180, 252, 0.03)"
              textColor="text-[#e2e8f0] text-xl font-light"
            />
            <span className="text-[10px] font-black text-slate-400 mt-5 uppercase tracking-widest block z-10">
              {weeklyHabitsStats.percent.toFixed(0)}% RATE
            </span>
          </div>

          {/* Top-Right: Cinematic Bar chart of rates */}
          <div className="md:col-span-8 flex flex-col justify-between p-8 bg-slate-900/40 rounded-none border border-white/5 relative overflow-hidden min-h-[200px]">
            <div className="absolute inset-0 bg-[#A5B4FC]/1 blur-[40px] pointer-events-none" />
            <span className="text-[8px] font-black text-[#A5B4FC]/80 uppercase tracking-widest mb-4 z-10">
              Weekly progress rates
            </span>
            <div className="flex-1 min-h-[140px] z-10">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyProgressChartData}>
                  <defs>
                    {weeklyProgressChartData.map((entry, index) => (
                      <linearGradient id={`bar-grad-${index}`} x1="0" y1="0" x2="0" y2="1" key={index}>
                        <stop offset="0%" stopColor={entry.color} stopOpacity={0.85} />
                        <stop offset="100%" stopColor={entry.color} stopOpacity={0.1} />
                      </linearGradient>
                    ))}
                  </defs>
                  <XAxis dataKey="name" fontSize={8} stroke="#545870" tickLine={false} axisLine={false} />
                  <YAxis fontSize={8} stroke="#545870" tickLine={false} axisLine={false} domain={[0, 100]} />
                  <RechartsTooltip />
                  <Bar dataKey="progress" radius={0} barSize={16}>
                    {weeklyProgressChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`url(#bar-grad-${index})`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom Row: 5-Column Week checklists */}
          <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mt-2">
            {[0, 1, 2, 3, 4].map(wIndex => {
              const weekGoals = currentMonthWeeklyGoals.filter(g => g.weekIndex === wIndex);
              const weekColor = weekPalette[wIndex].color;

              return (
                <div key={wIndex} className="space-y-4 p-5 bg-slate-900/30 rounded-none border border-white/5 transition-all hover:border-white/10">
                  <div className="flex justify-between items-center pb-3 border-b border-white/5">
                    <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: weekColor }}>
                      Week {wIndex + 1}
                    </span>
                    <button
                      onClick={() => addWeeklyGoal(currentYear, currentMonth, wIndex)}
                      className="text-[9px] font-bold text-slate-500 hover:text-slate-200 p-0 border-none bg-transparent cursor-pointer transition-colors"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="space-y-3.5 max-h-[190px] overflow-y-auto pr-1">
                    {weekGoals.map(goal => (
                      <div key={goal.id} className="flex gap-3 items-start group">
                        <input
                          type="checkbox"
                          checked={goal.checked}
                          onChange={() => toggleWeeklyGoal(goal.id)}
                          className="w-3.5 h-3.5 mt-0.5 cursor-pointer shrink-0 rounded-none border-white/10 accent-[#A5B4FC]"
                        />
                        <div className="flex-1 min-w-0 group relative">
                          <input
                            type="text"
                            value={goal.text}
                            onChange={(e) => updateWeeklyGoalText(goal.id, e.target.value)}
                            className={`w-full bg-transparent border-none text-[11px] font-medium text-slate-200 focus:ring-0 outline-none p-0 ${
                              goal.checked ? 'line-through text-slate-500' : ''
                            }`}
                          />
                          <button
                            onClick={() => deleteWeeklyGoal(goal.id)}
                            className="absolute -right-1 top-0 text-[11px] text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-0 border-none bg-transparent cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* 5. MONTHLY TARGETS & REFLECTION LOGS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Monthly targets card */}
        <div className="lg:col-span-6 planner-card rounded-none overflow-hidden flex flex-col justify-between">
          <div className="bg-[#F9A8D4]/5 text-[#F9A8D4] px-10 py-7 flex justify-between items-center border-b border-white/5">
            <span className="text-[10px] font-black uppercase tracking-widest">
              MONTHLY TARGET TRACKER
            </span>
            <button
              onClick={() => addMonthlyGoal(currentYear, currentMonth)}
              className="text-[10px] font-black hover:underline p-0 border-none bg-transparent cursor-pointer text-[#F9A8D4] uppercase tracking-widest"
            >
              + Add Goal
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 p-10 flex-1">
            <div className="sm:col-span-4 flex flex-col items-center justify-center p-6 bg-slate-900/40 rounded-none border border-white/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-[#F9A8D4]/1 blur-[35px] pointer-events-none" />
              <ProgressRing
                percent={monthlyHabitsStats.percent}
                size={78}
                strokeWidth={5}
                primaryColor="#F9A8D4"
                secondaryColor="rgba(249, 168, 212, 0.03)"
                textColor="text-[#e2e8f0] text-lg font-light"
              />
              <span className="text-[10px] font-black text-slate-450 mt-4 block uppercase tracking-widest z-10">
                {monthlyHabitsStats.percent.toFixed(0)}% RATE
              </span>
            </div>

            <div className="sm:col-span-8 space-y-3 max-h-[180px] overflow-y-auto pr-1">
              {currentMonthGoals.map(goal => (
                <div key={goal.id} className="flex gap-3 items-center p-3 rounded-none bg-slate-900/30 border border-white/5 group relative transition-all hover:border-white/10">
                  <input
                    type="checkbox"
                    checked={goal.checked}
                    onChange={() => toggleMonthlyGoal(goal.id)}
                    className="w-3.5 h-3.5 rounded-none cursor-pointer shrink-0 accent-[#F9A8D4]"
                  />
                  <input
                    type="text"
                    value={goal.text}
                    onChange={(e) => updateMonthlyGoalText(goal.id, e.target.value)}
                    className={`flex-1 bg-transparent border-none text-[11px] font-medium text-slate-200 focus:ring-0 outline-none p-0 ${
                      goal.checked ? 'line-through text-slate-500' : ''
                    }`}
                  />
                  <button
                    onClick={() => deleteMonthlyGoal(goal.id)}
                    className="absolute right-3 top-4 text-xs text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-0 border-none bg-transparent cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Thought journal entry */}
        <div className="lg:col-span-6 planner-card rounded-none overflow-hidden relative">
          <div className="absolute inset-0 bg-[#86EFAC]/1 blur-[60px] pointer-events-none" />
          <div className="bg-[#86EFAC]/5 text-[#86EFAC] px-10 py-7 border-b border-white/5 relative z-10">
            <span className="text-[10px] font-black uppercase tracking-widest">
              Thought Journal diary
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 p-10 relative z-10">
            <div className="space-y-3">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">
                Monthly Affirmation
              </span>
              <textarea
                value={getAffirmation(currentYear, currentMonth)}
                onChange={(e) => updateAffirmation(currentYear, currentMonth, e.target.value)}
                placeholder="Write your study affirmation..."
                className="w-full bg-[#070b17]/65 text-slate-200 border border-white/5 rounded-none p-4 text-[11px] italic resize-none h-32 focus:ring-1 focus:ring-[#86EFAC] outline-none leading-relaxed shadow-inner"
              />
            </div>
            
            <div className="space-y-3">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">
                Growth Reflections
              </span>
              <textarea
                value={getReflection(currentYear, currentMonth)}
                onChange={(e) => updateReflection(currentYear, currentMonth, e.target.value)}
                placeholder="Write your monthly reflection thoughts..."
                className="w-full bg-[#070b17]/65 text-slate-200 border border-white/5 rounded-none p-4 text-[11px] italic resize-none h-32 focus:ring-1 focus:ring-[#86EFAC] outline-none leading-relaxed shadow-inner"
              />
            </div>
          </div>

        </div>

      </div>

      {/* Confirms */}
      <AnimatePresence>
        {resetConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setResetConfirmOpen(false)}
              className="absolute inset-0 bg-[#070b17]/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="relative w-full max-w-sm bg-[#121421] rounded-none p-6 border border-white/5 shadow-2xl z-10"
            >
              <h4 className="text-xs font-black uppercase text-red-400 tracking-wider mb-2">
                Reset Monthly Data
              </h4>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
                Are you sure you want to clear all checkbox ticks, count progress, weekly checklists, and monthly logs for this month? This action cannot be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setResetConfirmOpen(false)}
                  className="px-3.5 py-2 rounded-none bg-white/5 hover:bg-white/10 text-slate-350 text-[11px] font-bold cursor-pointer border-none"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetConfirm}
                  className="px-3.5 py-2 rounded-none bg-red-500/80 hover:bg-red-500 text-white text-[11px] font-bold cursor-pointer border-none"
                >
                  Confirm Reset
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {clearConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setClearConfirmOpen(false)}
              className="absolute inset-0 bg-[#070b17]/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="relative w-full max-w-sm bg-[#121421] rounded-none p-6 border border-white/5 shadow-2xl z-10"
            >
              <h4 className="text-xs font-black uppercase text-red-400 tracking-wider mb-2">
                Clear Daily Checklist
              </h4>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
                Are you sure you want to delete all daily habits? This will remove all default habits and any completions, allowing you to add up to 50 of your own custom habits. This action is permanent.
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setClearConfirmOpen(false)}
                  className="px-3.5 py-2 rounded-none bg-white/5 hover:bg-white/10 text-slate-350 text-[11px] font-bold cursor-pointer border-none"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearConfirm}
                  className="px-3.5 py-2 rounded-none bg-red-500/80 hover:bg-red-500 text-white text-[11px] font-bold cursor-pointer border-none"
                >
                  Delete All
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Habit Dialog Edit/Create */}
      <HabitDialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveHabit}
        onDelete={deleteDailyHabit}
        habit={selectedHabit}
      />
    </div>
  );
}
