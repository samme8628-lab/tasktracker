import React from 'react';
import {
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  ListTodo,
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HomeProps {
  onNavigate: (page: 'login' | 'register' | 'dashboard') => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-teal-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs sm:text-sm font-semibold mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Smart Personal Productivity Engine</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6 leading-[1.15]">
            Plan your day. Track your progress.{' '}
            <span className="block mt-1 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Get things done.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto text-base sm:text-xl text-slate-400 mb-10 leading-relaxed font-normal">
            Welcome to <strong className="text-white">Friendly Task Tracker</strong> — the simple, friendly, and intuitive task management tool designed to keep your focus clear and your days organized.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            {user ? (
              <button
                onClick={() => onNavigate('dashboard')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2 group"
              >
                <span>Go to Your Dashboard</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('register')}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2 group"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Get Started Free</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => onNavigate('login')}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-base border border-slate-800 transition-colors flex items-center justify-center"
                >
                  <span>Login to Account</span>
                </button>
              </>
            )}
          </div>

          {/* App Visual Preview Mockup */}
          <div className="mt-14 max-w-4xl mx-auto rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-6 shadow-2xl relative group">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-xs text-slate-500 font-mono ml-2">dashboard.friendlytasks.app</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Live Sync Ready</span>
              </div>
            </div>

            {/* Mock Task Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">High Priority</span>
                  <span className="text-[10px] text-amber-400 font-medium">Pending</span>
                </div>
                <h4 className="font-bold text-sm text-white mb-1">📚 Complete DBMS Assignment</h4>
                <p className="text-xs text-slate-400 line-clamp-2">Finish Unit 3 assignment and prepare lecture notes for review.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">Medium Priority</span>
                  <span className="text-[10px] text-sky-400 font-medium">In Progress</span>
                </div>
                <h4 className="font-bold text-sm text-white mb-1">💻 Build Task Tracker REST API</h4>
                <p className="text-xs text-slate-400 line-clamp-2">Integrate JWT authentication and Express CRUD controllers.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 opacity-75">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Low Priority</span>
                  <span className="text-[10px] text-emerald-400 font-medium flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Completed</span>
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-300 line-through mb-1">⚙️ Environment Configuration</h4>
                <p className="text-xs text-slate-500 line-clamp-2">Set up MongoDB Mongoose schemas and environment variables.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-12 bg-slate-900/50 border-t border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Private & Protected</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Your tasks belong to you alone. Secured with encrypted password hashing (bcrypt) and JWT authorization.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="w-12 h-12 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Instant Updates</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Real-time dashboard statistics and seamless UI updates whenever you create, edit, or complete tasks.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="w-12 h-12 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Filter & Focus</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Search tasks by keyword and filter by status or priority to keep your daily momentum focused and clear.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-800/80 text-center text-xs text-slate-500">
        <p>© 2026 Friendly Task Tracker • Designed for focused productivity</p>
      </footer>
    </div>
  );
};
