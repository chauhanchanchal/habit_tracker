import { useHabits } from '../context/HabitContext';

export default function MonthSelector() {
  const { currentMonth, currentYear, setCurrentMonth, setCurrentYear } = useHabits();

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = [2025, 2026, 2027, 2028, 2029, 2030];

  return (
    <div className="flex items-center gap-1.5 p-1 bg-white/80 dark:bg-[#131427]/60 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/60 rounded-none shadow-sm">
      <select
        value={currentMonth}
        onChange={(e) => setCurrentMonth(parseInt(e.target.value))}
        className="text-[11px] font-extrabold uppercase tracking-wider bg-transparent text-slate-700 dark:text-slate-200 border-none outline-none cursor-pointer py-1 px-2.5 rounded-none hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        {months.map((m, idx) => (
          <option key={m} value={idx} className="bg-white dark:bg-[#131427] text-slate-800 dark:text-white normal-case">
            {m}
          </option>
        ))}
      </select>

      <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-800" />

      <select
        value={currentYear}
        onChange={(e) => setCurrentYear(parseInt(e.target.value))}
        className="text-[11px] font-extrabold uppercase tracking-wider bg-transparent text-slate-700 dark:text-slate-200 border-none outline-none cursor-pointer py-1 px-2.5 rounded-none hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        {years.map(y => (
          <option key={y} value={y} className="bg-white dark:bg-[#131427] text-slate-800 dark:text-white">
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}
