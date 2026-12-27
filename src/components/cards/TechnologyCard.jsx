import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, HelpCircle } from 'lucide-react';
import { TechIcon } from '../common/TechIcon';
import { calculatePercentage } from '../../utils/formatters';

export function TechnologyCard({ technology, completedCount = 0 }) {
  const totalQ = technology.question_count || 0;
  const pct = calculatePercentage(completedCount, totalQ);

  return (
    <Link
      to={`/tech/${technology.slug}`}
      className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/60 group-hover:scale-105 transition-transform">
            <TechIcon name={technology.icon} className="w-6 h-6" />
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {technology.difficulty_range}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {technology.name}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {technology.short_description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
            {totalQ} Questions
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
            {technology.note_count || 0} Study Notes
          </span>
        </div>

        {totalQ > 0 && completedCount > 0 && (
          <div>
            <div className="flex justify-between text-[11px] text-slate-500 mb-1">
              <span>Progress</span>
              <span>{pct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-sm font-semibold text-indigo-600 dark:text-indigo-400 pt-1">
          <span>Explore</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}
