import React from 'react';
import { ListTodo, Clock, PlayCircle, CheckCircle2 } from 'lucide-react';
import { TaskStats, FilterStatus } from '../types';

interface StatsCardProps {
  stats: TaskStats;
  activeFilter?: FilterStatus;
  onSelectFilter?: (filter: FilterStatus) => void;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  stats,
  activeFilter,
  onSelectFilter,
}) => {
  const items = [
    {
      label: 'Total Tasks',
      value: stats.total,
      filter: 'All' as FilterStatus,
      icon: ListTodo,
      badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      activeRing: 'ring-2 ring-indigo-500',
      iconBg: 'bg-indigo-500/20 text-indigo-400',
    },
    {
      label: 'Pending',
      value: stats.pending,
      filter: 'Pending' as FilterStatus,
      icon: Clock,
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      activeRing: 'ring-2 ring-amber-500',
      iconBg: 'bg-amber-500/20 text-amber-400',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      filter: 'In Progress' as FilterStatus,
      icon: PlayCircle,
      badgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      activeRing: 'ring-2 ring-sky-500',
      iconBg: 'bg-sky-500/20 text-sky-400',
    },
    {
      label: 'Completed',
      value: stats.completed,
      filter: 'Completed' as FilterStatus,
      icon: CheckCircle2,
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      activeRing: 'ring-2 ring-emerald-500',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeFilter === item.filter;

        return (
          <button
            key={item.label}
            onClick={() => onSelectFilter?.(item.filter)}
            className={`relative p-4 sm:p-5 rounded-2xl bg-slate-900 border text-left transition-all duration-200 group ${
              isActive
                ? `${item.activeRing} bg-slate-800/90 border-transparent shadow-lg`
                : 'border-slate-800 hover:border-slate-700 hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs sm:text-sm font-medium text-slate-400">
                {item.label}
              </span>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${item.iconBg}`}
              >
                <Icon className="w-5 h-5 stroke-[2.2]" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {item.value}
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${item.badgeColor}`}
              >
                {item.filter === 'All' ? 'View All' : item.filter}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
