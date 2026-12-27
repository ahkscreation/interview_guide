import { useEffect, useState } from 'react';
import { BookOpen, FileText, HelpCircle } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { DifficultyBadge } from '../../components/common/DifficultyBadge';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminService.getStats().then(setStats);
  }, []);

  const cards = [
    { label: 'Technologies', value: stats?.total_technologies ?? '—', icon: BookOpen, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
    { label: 'Questions', value: stats?.total_questions ?? '—', icon: HelpCircle, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
    { label: 'Study Notes', value: stats?.total_notes ?? '—', icon: FileText, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Overview of platform content and recent additions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
              <c.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{c.label}</p>
              <p className="text-2xl font-bold">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-lg font-bold mb-4">Recently Added Questions</h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {(stats?.recent_questions || []).map((q) => (
            <div key={q.id} className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{q.title}</p>
                <p className="text-xs text-slate-500">{q.technology_name}</p>
              </div>
              <DifficultyBadge difficulty={q.difficulty} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
