import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  label?: string;
  variant?: 'cyan' | 'emerald' | 'rose' | 'amber' | 'gradient';
  showPercentage?: boolean;
  height?: 'sm' | 'md' | 'lg';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  variant = 'cyan',
  showPercentage = true,
  height = 'md',
}) => {
  const clampedValue = Math.min(100, Math.max(0, Math.round(value)));

  const heightClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  }[height];

  const variantGradients = {
    cyan: 'bg-gradient-to-r from-cyan-500 to-blue-500',
    emerald: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    rose: 'bg-gradient-to-r from-rose-500 to-pink-500',
    amber: 'bg-gradient-to-r from-amber-500 to-orange-500',
    gradient: 'bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500',
  }[variant];

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1 text-xs">
          {label && <span className="text-slate-400 font-medium">{label}</span>}
          {showPercentage && <span className="text-slate-200 font-semibold">{clampedValue}%</span>}
        </div>
      )}
      <div className={`w-full bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/50 ${heightClasses}`}>
        <div
          className={`${variantGradients} h-full rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
};
