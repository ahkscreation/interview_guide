import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  const navItems = (
    <>
      <NavLink to="/admin" end onClick={() => setSidebarOpen(false)} className={linkClass}>
        <LayoutDashboard className="w-4 h-4" />
        Dashboard
      </NavLink>
      <NavLink
        to="/admin/technologies"
        onClick={() => setSidebarOpen(false)}
        className={linkClass}
      >
        <BookOpen className="w-4 h-4" />
        Technologies
      </NavLink>
      <NavLink
        to="/admin/questions"
        onClick={() => setSidebarOpen(false)}
        className={linkClass}
      >
        <HelpCircle className="w-4 h-4" />
        Questions
      </NavLink>
      <NavLink to="/admin/notes" onClick={() => setSidebarOpen(false)} className={linkClass}>
        <FileText className="w-4 h-4" />
        Study Notes
      </NavLink>
    </>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <Link to="/" className="px-2 py-2 mb-6 flex items-center gap-2 font-bold text-lg">
          <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm">
            DC
          </span>
          <span>DevCodex Admin</span>
        </Link>
        <nav className="flex-1 space-y-1">{navItems}</nav>
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="px-3 text-xs text-slate-500 truncate">{admin?.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 backdrop-blur-sm flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-white dark:bg-slate-900 p-4 flex flex-col h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-lg">DevCodex Admin</span>
              <button type="button" onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">{navItems}</nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-rose-600"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800"
            aria-label="Open admin navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-sm text-slate-500 hidden lg:block">
            Content Management &amp; Publishing Console
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              View Public Site
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
