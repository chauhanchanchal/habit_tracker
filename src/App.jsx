import { HabitProvider, useHabits } from './context/HabitContext';
import { ThemeProvider } from './context/ThemeContext';
import MonthSelector from './components/MonthSelector';
import Dashboard from './pages/Dashboard';
import { getMonthName } from './utils/helpers';
import { useTheme } from './context/ThemeContext';
import { Compass } from 'lucide-react';

function AppContent() {
  const { currentMonth, currentYear } = useHabits();

  return (
    <div className="min-h-screen bg-[#070b17] text-[#e2e8f0] relative overflow-hidden font-sans py-12 sm:py-16 px-4 sm:px-6 md:px-8">
      
      {/* Background atmosphere is now handled beautifully by body gradients in CSS */}

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Soft Minimal Header */}
        <header className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 pb-6 border-b border-white/5">
          <div>
            <div className="flex items-center gap-1.5 mb-1.5 opacity-60">
              <Compass className="w-3.5 h-3.5 text-[#a5b4fc]" />
              <span className="text-[9px] font-black uppercase tracking-widest text-[#a5b4fc]">
                Daily Planner
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-normal tracking-tight text-white flex items-baseline gap-2.5">
              <span className="font-serif italic font-light">{getMonthName(currentMonth)}</span>
              <span className="text-lg font-light text-slate-500 font-serif italic">{currentYear}</span>
            </h1>
          </div>

          <div>
            {/* Minimal Horizontal Dropdown */}
            <MonthSelector />
          </div>
        </header>

        {/* Dashboard Pages */}
        <main>
          <Dashboard />
        </main>
        
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <HabitProvider>
        <AppContent />
      </HabitProvider>
    </ThemeProvider>
  );
}
