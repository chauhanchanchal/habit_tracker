import { v4 as uuidv4 } from 'uuid';

export function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

export function getMonthName(month) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month];
}

export function getShortMonthName(month) {
  return getMonthName(month).slice(0, 3);
}

export function getDayName(year, month, day) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days[new Date(year, month, day).getDay()];
}

export function createHabit(name, category = 'Productivity', icon = '⚡') {
  return {
    id: uuidv4(),
    name,
    category,
    icon,
    createdAt: new Date().toISOString(),
  };
}

const isCompleted = (val, target = 1) => {
  if (val === true) return true;
  if (typeof val === 'number') return val >= target;
  return false;
};

export function calculateStreak(completions, year, month, target = 1) {
  const daysInMonth = getDaysInMonth(year, month);
  const today = new Date();
  const currentDay = (today.getFullYear() === year && today.getMonth() === month)
    ? today.getDate()
    : daysInMonth;
  
  let streak = 0;
  for (let d = currentDay; d >= 1; d--) {
    const key = `${year}-${month}-${d}`;
    if (isCompleted(completions[key], target)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function calculateLongestStreak(completions, year, month, target = 1) {
  const daysInMonth = getDaysInMonth(year, month);
  let longest = 0;
  let current = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${month}-${d}`;
    if (isCompleted(completions[key], target)) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }
  return longest;
}

export function calculateCompletionPercent(completions, year, month, target = 1) {
  const daysInMonth = getDaysInMonth(year, month);
  const today = new Date();
  const maxDay = (today.getFullYear() === year && today.getMonth() === month)
    ? today.getDate()
    : daysInMonth;
  
  let completed = 0;
  for (let d = 1; d <= maxDay; d++) {
    const key = `${year}-${month}-${d}`;
    if (isCompleted(completions[key], target)) completed++;
  }
  return maxDay > 0 ? Math.round((completed / maxDay) * 100) : 0;
}

export function calculateTotalCompleted(completions, year, month, target = 1) {
  const daysInMonth = getDaysInMonth(year, month);
  let count = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${month}-${d}`;
    if (isCompleted(completions[key], target)) count++;
  }
  return count;
}

export function calculateMissedDays(completions, year, month, target = 1) {
  const daysInMonth = getDaysInMonth(year, month);
  const today = new Date();
  const maxDay = (today.getFullYear() === year && today.getMonth() === month)
    ? today.getDate()
    : daysInMonth;
  
  let missed = 0;
  for (let d = 1; d <= maxDay; d++) {
    const key = `${year}-${month}-${d}`;
    if (!isCompleted(completions[key], target)) missed++;
  }
  return missed;
}

export function getWeeklyCompletion(habits, year, month) {
  const weeks = [[], [], [], [], []];
  const daysInMonth = getDaysInMonth(year, month);
  
  for (let d = 1; d <= daysInMonth; d++) {
    const weekIndex = Math.min(Math.floor((d - 1) / 7), 4);
    weeks[weekIndex].push(d);
  }

  return weeks.filter(w => w.length > 0).map((week, i) => {
    let totalPossible = 0;
    let totalDone = 0;
    habits.forEach(habit => {
      week.forEach(day => {
        const key = `${year}-${month}-${day}`;
        totalPossible++;
        if (habit.completions && habit.completions[key]) totalDone++;
      });
    });
    return {
      week: `W${i + 1}`,
      completion: totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0,
      done: totalDone,
      total: totalPossible,
    };
  });
}

export function calculateConsistencyScore(habits, year, month) {
  if (habits.length === 0) return 0;
  const totalPercent = habits.reduce((sum, h) => {
    return sum + calculateCompletionPercent(h.completions || {}, year, month);
  }, 0);
  return Math.round(totalPercent / habits.length);
}

export function calculateProductivityScore(habits, year, month) {
  if (habits.length === 0) return 0;
  const consistency = calculateConsistencyScore(habits, year, month);
  const avgStreak = habits.reduce((sum, h) => {
    return sum + calculateStreak(h.completions || {}, year, month);
  }, 0) / habits.length;
  
  const streakBonus = Math.min(avgStreak * 3, 20);
  return Math.min(Math.round(consistency * 0.8 + streakBonus), 100);
}

export function getBestHabit(habits, year, month) {
  if (habits.length === 0) return null;
  let best = habits[0];
  let bestPercent = 0;
  habits.forEach(h => {
    const pct = calculateCompletionPercent(h.completions || {}, year, month);
    if (pct > bestPercent) {
      bestPercent = pct;
      best = h;
    }
  });
  return { ...best, percent: bestPercent };
}

export function getMostMissedHabit(habits, year, month) {
  if (habits.length === 0) return null;
  let worst = habits[0];
  let worstMissed = 0;
  habits.forEach(h => {
    const missed = calculateMissedDays(h.completions || {}, year, month);
    if (missed > worstMissed) {
      worstMissed = missed;
      worst = h;
    }
  });
  return { ...worst, missed: worstMissed };
}

export function getMonthlyTrend(habits, year) {
  const data = [];
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  for (let m = 0; m < 12; m++) {
    if (year === currentYear && m > currentMonth) break;
    const avg = habits.length > 0
      ? Math.round(habits.reduce((sum, h) => {
          return sum + calculateCompletionPercent(h.completions || {}, year, m);
        }, 0) / habits.length)
      : 0;
    data.push({
      month: getShortMonthName(m),
      completion: avg,
    });
  }
  return data;
}

export function getHabitComparisonData(habits, year, month) {
  return habits.map(h => ({
    name: h.name.length > 12 ? h.name.slice(0, 12) + '…' : h.name,
    fullName: h.name,
    completion: calculateCompletionPercent(h.completions || {}, year, month),
    streak: calculateStreak(h.completions || {}, year, month),
    category: h.category,
  }));
}

export function getHeatmapData(habits, year, month) {
  const daysInMonth = getDaysInMonth(year, month);
  const data = [];
  for (let d = 1; d <= daysInMonth; d++) {
    let count = 0;
    habits.forEach(h => {
      const key = `${year}-${month}-${d}`;
      if (h.completions && h.completions[key]) count++;
    });
    data.push({
      day: d,
      dayName: getDayName(year, month, d - 1),
      count,
      total: habits.length,
      intensity: habits.length > 0 ? count / habits.length : 0,
    });
  }
  return data;
}

export function getAchievements(habits, year, month) {
  const badges = [];
  const consistency = calculateConsistencyScore(habits, year, month);
  const productivity = calculateProductivityScore(habits, year, month);
  
  if (habits.length >= 1) badges.push({ id: 'first_habit', label: 'First Step', icon: '🌱', desc: 'Created your first habit' });
  if (habits.length >= 5) badges.push({ id: 'five_habits', label: 'Committed', icon: '🎯', desc: 'Tracking 5+ habits' });
  if (habits.length >= 10) badges.push({ id: 'ten_habits', label: 'Powerhouse', icon: '💪', desc: 'Tracking 10+ habits' });
  
  if (consistency >= 50) badges.push({ id: 'half_way', label: 'Halfway', icon: '🔥', desc: '50%+ consistency' });
  if (consistency >= 80) badges.push({ id: 'on_fire', label: 'On Fire', icon: '⚡', desc: '80%+ consistency' });
  if (consistency >= 100) badges.push({ id: 'perfect', label: 'Perfect Month', icon: '👑', desc: '100% completion' });
  
  const hasLongStreak = habits.some(h => calculateStreak(h.completions || {}, year, month) >= 7);
  if (hasLongStreak) badges.push({ id: 'week_streak', label: 'Week Warrior', icon: '🗓️', desc: '7+ day streak' });
  
  const has14Streak = habits.some(h => calculateStreak(h.completions || {}, year, month) >= 14);
  if (has14Streak) badges.push({ id: 'two_week', label: 'Unstoppable', icon: '🚀', desc: '14+ day streak' });
  
  if (productivity >= 90) badges.push({ id: 'high_prod', label: 'Peak Performance', icon: '💎', desc: '90+ productivity score' });
  
  return badges;
}
