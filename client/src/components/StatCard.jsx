import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badgeText,
  badgeType = 'default', // 'default' | 'success' | 'warning' | 'danger'
  gradient = 'from-emerald-500/10 to-teal-500/5',
  iconColor = 'text-emerald-600',
  iconBg = 'bg-emerald-100/80'
}) {
  const badgeStyles = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200'
  };

  return (
    <div className="relative overflow-hidden bg-white/90 backdrop-blur-md rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 group">
      <div className={`absolute -right-8 -top-8 w-28 h-28 rounded-full bg-gradient-to-br ${gradient} blur-xl group-hover:scale-125 transition-transform duration-300 pointer-events-none`} />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1 tracking-tight">{value}</h3>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
              {subtitle}
            </p>
          )}
        </div>

        {Icon && (
          <div className={`p-3 rounded-xl ${iconBg} ${iconColor} shrink-0 shadow-inner group-hover:scale-105 transition-transform`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {badgeText && (
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${badgeStyles[badgeType] || badgeStyles.default}`}>
            {badgeText}
          </span>
        </div>
      )}
    </div>
  );
}
