import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Edit2,
  Trash2,
  AlertCircle,
  Clock,
  PlayCircle,
  Tag,
} from 'lucide-react';
import { Task, Priority, Status } from '../types';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onComplete: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onComplete,
}) => {
  const isCompleted = task.status === 'Completed';

  // Format dates
  const formatDate = (dateString: string) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isOverdue =
    !isCompleted &&
    new Date(task.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);

  // Priority Styles
  const getPriorityStyle = (priority: Priority) => {
    switch (priority) {
      case 'High':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Low':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  // Status Styles
  const getStatusStyle = (status: Status) => {
    switch (status) {
      case 'Completed':
        return {
          badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
          icon: CheckCircle2,
        };
      case 'In Progress':
        return {
          badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
          icon: PlayCircle,
        };
      case 'Pending':
      default:
        return {
          badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
          icon: Clock,
        };
    }
  };

  const statusConfig = getStatusStyle(task.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div
      className={`group relative p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
        isCompleted
          ? 'bg-slate-900/60 border-slate-800/80 opacity-85 hover:opacity-100'
          : 'bg-slate-900 border-slate-800 hover:border-slate-700 hover:shadow-xl hover:shadow-slate-950/40'
      }`}
    >
      {/* Top row: Badges */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-2">
            {/* Priority Badge */}
            <span
              className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getPriorityStyle(
                task.priority
              )}`}
            >
              <Tag className="w-3 h-3" />
              <span>{task.priority} Priority</span>
            </span>

            {/* Status Badge */}
            <span
              className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusConfig.badge}`}
            >
              <StatusIcon className="w-3 h-3" />
              <span>{task.status}</span>
            </span>
          </div>

          {/* Overdue Warning */}
          {isOverdue && (
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-rose-950/80 text-rose-300 border border-rose-800/60 text-[11px] font-medium">
              <AlertCircle className="w-3 h-3" />
              <span>Overdue</span>
            </span>
          )}
        </div>

        {/* Task Title */}
        <h3
          className={`text-lg font-bold tracking-tight mb-2 ${
            isCompleted
              ? 'text-slate-400 line-through decoration-emerald-500/60 decoration-2'
              : 'text-white'
          }`}
        >
          {task.title}
        </h3>

        {/* Task Description */}
        {task.description ? (
          <p className="text-sm text-slate-300/90 leading-relaxed mb-4 line-clamp-3 whitespace-pre-line">
            {task.description}
          </p>
        ) : (
          <p className="text-xs text-slate-500 italic mb-4">No description provided</p>
        )}
      </div>

      {/* Bottom section: Dates & Action buttons */}
      <div className="pt-3 border-t border-slate-800/80 mt-2 flex items-center justify-between gap-2">
        {/* Due & Created Dates */}
        <div className="text-xs text-slate-400 space-y-0.5">
          <div className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Due: <strong className="text-slate-200">{formatDate(task.dueDate)}</strong>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-1.5">
          {/* Complete Button */}
          {!isCompleted && (
            <button
              onClick={() => onComplete(task._id)}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors"
              title="Mark as Complete"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Complete</span>
            </button>
          )}

          {/* Edit Button */}
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Edit task"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            onClick={() => onDelete(task._id)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
