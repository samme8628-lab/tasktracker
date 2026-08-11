import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Loader2 } from 'lucide-react';

type Page = 'home' | 'login' | 'register' | 'dashboard';

const MainApp: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('home');

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        // Logged in user defaults to dashboard
        setCurrentPage('dashboard');
      } else {
        // Not logged in defaults to home or login
        if (currentPage === 'dashboard') {
          setCurrentPage('login');
        }
      }
    }
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className="text-sm font-medium text-slate-400">Loading Friendly Task Tracker...</p>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={(p) => setCurrentPage(p)} />;
      case 'login':
        return <Login onNavigate={(p) => setCurrentPage(p)} />;
      case 'register':
        return <Register onNavigate={(p) => setCurrentPage(p)} />;
      case 'dashboard':
        if (!user) {
          return <Login onNavigate={(p) => setCurrentPage(p)} />;
        }
        return <Dashboard />;
      default:
        return <Home onNavigate={(p) => setCurrentPage(p)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans antialiased text-slate-100">
      <Navbar onNavigate={(p) => setCurrentPage(p)} currentPage={currentPage} />
      <main>{renderPage()}</main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
