import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>DevCodex Technical Interview Preparation Library</p>
          <p>Structured Q&amp;As · Book-Style Reading · Zero-Registration Progress</p>
        </div>
      </footer>
    </div>
  );
}
