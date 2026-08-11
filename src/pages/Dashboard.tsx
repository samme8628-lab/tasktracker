import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Calendar,
  ArrowUpDown,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Task,
  TaskStats,
  FilterStatus,
  FilterPriority,
  SortOption,
  Priority,
  Status,
} from '../types';
import { StatsCard } from '../components/StatsCard';
import { TaskCard } from '../components/TaskCard';
import { TaskFormModal } from '../components/TaskFormModal';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>('All');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [deletingTaskTitle, setDeletingTaskTitle] = useState<string>('');

  // Toast Notification State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch Tasks
  const fetchTasks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
      setError(err instanceof Error ? err.message : 'Unable to load tasks from server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Compute Statistics
  const stats: TaskStats = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === 'Pending').length,
      inProgress: tasks.filter((t) => t.status === 'In Progress').length,
      completed: tasks.filter((t) => t.status === 'Completed').length,
    };
  }, [tasks]);

  // Filter & Search Logic
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        // Status filter
        if (statusFilter !== 'All' && task.status !== statusFilter) return false;
        // Priority filter
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
        // Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          const matchesTitle = task.title.toLowerCase().includes(query);
          const matchesDesc = (task.description || '').toLowerCase().includes(query);
          if (!matchesTitle && !matchesDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'dueDate') {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (sortBy === 'createdAt') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'priority') {
          const weight: Record<Priority, number> = { High: 3, Medium: 2, Low: 1 };
          return weight[b.priority] - weight[a.priority];
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [tasks, statusFilter, priorityFilter, searchQuery, sortBy]);

  // Task Handlers
  const handleCreateOrUpdateTask = async (data: {
    title: string;
    description: string;
    priority: Priority;
    status: Status;
    dueDate: string;
  }) => {
    if (editingTask) {
      // Update
      const updated = await api.updateTask(editingTask._id, data);
      setTasks((prev) => prev.map((t) => (t._id === editingTask._id ? updated : t)));
      showToast('Task updated successfully!');
    } else {
      // Create
      const created = await api.createTask(data);
      setTasks((prev) => [created, ...prev]);
      showToast('New task created successfully!');
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      const updated = await api.completeTask(taskId);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
      showToast('Task marked as completed! 🎉');
    } catch (err) {
      showToast('Failed to complete task.', 'error');
    }
  };

  const handleDeletePrompt = (taskId: string) => {
    const task = tasks.find((t) => t._id === taskId);
    setDeletingTaskId(taskId);
    setDeletingTaskTitle(task ? task.title : '');
  };

  const handleConfirmDelete = async () => {
    if (!deletingTaskId) return;
    try {
      await api.deleteTask(deletingTaskId);
      setTasks((prev) => prev.filter((t) => t._id !== deletingTaskId));
      showToast('Task deleted successfully.');
    } catch (err) {
      showToast('Failed to delete task.', 'error');
    } finally {
      setDeletingTaskId(null);
    }
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Toast Banner */}
        {toast && (
          <div
            className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-4 py-3 rounded-2xl shadow-2xl border text-sm font-semibold animate-slideUp ${
              toast.type === 'success'
                ? 'bg-slate-900 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-900 border-rose-500/40 text-rose-400'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400" />
            )}
            <span>{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-2 p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Dashboard Header Greeting */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 p-6 rounded-3xl">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
              <span>Hi, {user?.name || 'Friend'} 👋</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-400 mt-1">
              Let's get things done today! Track your progress and accomplish your goals.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="self-start md:self-auto flex items-center space-x-2 px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-emerald-500/25 active:scale-95"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>Add Task</span>
          </button>
        </div>

        {/* Dashboard Statistics Grid */}
        <StatsCard
          stats={stats}
          activeFilter={statusFilter}
          onSelectFilter={(f) => setStatusFilter(f)}
        />

        {/* Search, Filters, and Sort Controls Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search tasks by title or description..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white placeholder-slate-500 text-sm outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter & Sort Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Status Filter */}
            <div className="flex items-center space-x-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
                className="bg-transparent text-slate-200 font-medium outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Statuses</option>
                <option value="Pending" className="bg-slate-900">Pending</option>
                <option value="In Progress" className="bg-slate-900">In Progress</option>
                <option value="Completed" className="bg-slate-900">Completed</option>
              </select>
            </div>

            {/* Priority Filter */}
            <div className="flex items-center space-x-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
              <span className="text-slate-400 font-bold">P:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as FilterPriority)}
                className="bg-transparent text-slate-200 font-medium outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Priorities</option>
                <option value="High" className="bg-slate-900">High Priority</option>
                <option value="Medium" className="bg-slate-900">Medium Priority</option>
                <option value="Low" className="bg-slate-900">Low Priority</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-slate-200 font-medium outline-none cursor-pointer"
              >
                <option value="dueDate" className="bg-slate-900">Sort by Due Date</option>
                <option value="priority" className="bg-slate-900">Sort by Priority</option>
                <option value="createdAt" className="bg-slate-900">Sort by Created</option>
                <option value="title" className="bg-slate-900">Sort by Title</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Alert with Retry */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-800 flex items-center justify-between text-rose-200 text-sm">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-rose-400" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchTasks}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-rose-900 hover:bg-rose-800 text-white font-medium text-xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Task Cards Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold text-white tracking-tight">
              My Tasks
            </h2>
            <span className="text-xs text-slate-400 font-medium">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </span>
          </div>

          {/* Loading Skeleton */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse h-48 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="h-4 bg-slate-800 rounded w-1/3" />
                    <div className="h-6 bg-slate-800 rounded w-3/4" />
                    <div className="h-4 bg-slate-800 rounded w-1/2" />
                  </div>
                  <div className="h-8 bg-slate-800 rounded w-full" />
                </div>
              ))}
            </div>
          ) : filteredTasks.length > 0 ? (
            /* Task Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={openEditModal}
                  onDelete={handleDeletePrompt}
                  onComplete={handleCompleteTask}
                />
              ))}
            </div>
          ) : (
            /* Friendly Empty State */
            <div className="text-center py-16 px-4 rounded-3xl bg-slate-900/40 border border-slate-800/80 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold mx-auto mb-4 border border-emerald-500/20">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                🎉 You're all caught up!
              </h3>
              <p className="text-sm text-slate-400 mb-6 max-w-xs mx-auto">
                {searchQuery || statusFilter !== 'All' || priorityFilter !== 'All'
                  ? 'No tasks matched your search or filters. Try adjusting your filters!'
                  : 'Create your first task and start getting things done.'}
              </p>
              <button
                onClick={openCreateModal}
                className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all shadow-lg shadow-emerald-500/20"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>+ Add Your First Task</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Task Creation / Edit Modal */}
      <TaskFormModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleCreateOrUpdateTask}
        initialData={editingTask}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deletingTaskId}
        onClose={() => setDeletingTaskId(null)}
        onConfirm={handleConfirmDelete}
        taskTitle={deletingTaskTitle}
      />
    </div>
  );
};
