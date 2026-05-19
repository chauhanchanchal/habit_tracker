export const CATEGORIES = [
  { id: 'health', name: 'Health', color: '#51cf66', darkColor: '#69db7c', icon: '💚', gradient: 'from-green-400 to-emerald-500' },
  { id: 'study', name: 'Study', color: '#5c7cfa', darkColor: '#748ffc', icon: '📘', gradient: 'from-blue-400 to-indigo-500' },
  { id: 'fitness', name: 'Fitness', color: '#ff922b', darkColor: '#ffa94d', icon: '🏋️', gradient: 'from-orange-400 to-amber-500' },
  { id: 'productivity', name: 'Productivity', color: '#cc5de8', darkColor: '#da77f2', icon: '⚡', gradient: 'from-purple-400 to-fuchsia-500' },
  { id: 'mental_health', name: 'Mental Health', color: '#22b8cf', darkColor: '#3bc9db', icon: '🧠', gradient: 'from-cyan-400 to-teal-500' },
  { id: 'custom', name: 'Custom', color: '#f06595', darkColor: '#f783ac', icon: '✨', gradient: 'from-pink-400 to-rose-500' },
];

export function getCategoryById(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[5];
}

export function getCategoryColor(id, isDark = false) {
  const cat = getCategoryById(id);
  return isDark ? cat.darkColor : cat.color;
}
