import { motion } from 'framer-motion';
import { Award } from 'lucide-react';

export default function AchievementCard({ badge, unlocked = false }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      className={`relative p-5 rounded-3xl border transition-all ${
        unlocked
          ? 'bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/15 dark:to-slate-900 border-indigo-100 dark:border-indigo-500/20 shadow-sm'
          : 'bg-slate-50/50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800 opacity-60'
      }`}
    >
      <div className="flex gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm ${
          unlocked 
            ? 'bg-white dark:bg-slate-800' 
            : 'bg-slate-100 dark:bg-slate-800'
        }`}>
          {unlocked ? badge.icon : '🔒'}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
            {badge.label}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {badge.desc}
          </p>
        </div>
      </div>

      {unlocked && (
        <div className="absolute top-3 right-3">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </div>
      )}
    </motion.div>
  );
}
