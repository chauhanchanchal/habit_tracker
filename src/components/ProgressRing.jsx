import { motion } from 'framer-motion';

export default function ProgressRing({ 
  percent = 0, 
  size = 120, 
  strokeWidth = 10, 
  primaryColor = '#5c7cfa', 
  secondaryColor = 'rgba(92, 124, 250, 0.1)',
  textColor = 'text-slate-800 dark:text-slate-200'
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(percent, 100) / 100) * circumference;
  const gradientId = `ring-grad-${primaryColor.replace('#', '')}`;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={primaryColor} stopOpacity={0.7} />
          </linearGradient>
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={secondaryColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          strokeLinecap="square"
          filter="url(#glow)"
        />
      </svg>
      {/* Percentage Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`text-[12px] font-black tracking-wider text-slate-100`}>
          {Math.round(percent)}%
        </span>
      </div>
    </div>
  );
}
