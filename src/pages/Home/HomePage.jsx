import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { publicService } from '../../services/publicService';
import { TechnologyCard } from '../../components/cards/TechnologyCard';
import { useProgress } from '../../hooks/useProgress';
import { useDebounce } from '../../hooks/useDebounce';

export default function HomePage() {
  const [technologies, setTechnologies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search, 200);
  const { getTechCompletedCount } = useProgress();

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const techRes = await publicService.getTechnologies();
        if (active) setTechnologies(techRes);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredTechnologies = useMemo(() => {
    if (!debouncedSearch.trim()) return technologies;
    const q = debouncedSearch.toLowerCase();
    return technologies.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.short_description.toLowerCase().includes(q)
    );
  }, [technologies, debouncedSearch]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Interview Preparation Library
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-500 dark:text-slate-400">
            Select a technology card to read simple, structured interview Q&amp;As and study notes.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search technologies..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-52 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse p-6"
            />
          ))}
        </div>
      ) : filteredTechnologies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <p className="text-slate-500 dark:text-slate-400">
            No technologies match &ldquo;{debouncedSearch}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTechnologies.map((tech) => (
            <TechnologyCard
              key={tech.id}
              technology={tech}
              completedCount={getTechCompletedCount(tech.slug)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
