import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, FileText, HelpCircle, Search, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { publicService } from '../../services/publicService';

export function GlobalSearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ technologies: [], questions: [], notes: [] });
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 250);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults({ technologies: [], questions: [], notes: [] });
    }
  }, [open]);

  useEffect(() => {
    let active = true;
    async function run() {
      if (!debouncedQuery.trim()) {
        setResults({ technologies: [], questions: [], notes: [] });
        return;
      }
      setLoading(true);
      try {
        const res = await publicService.globalSearch(debouncedQuery);
        if (active) setResults(res);
      } finally {
        if (active) setLoading(false);
      }
    }
    run();
    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  if (!open) return null;

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  const hasResults =
    results.technologies.length > 0 || results.questions.length > 0 || results.notes.length > 0;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 bg-slate-950/60 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search technologies, interview questions, or study notes..."
            className="flex-1 bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-sm sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {loading && <p className="text-sm text-slate-500 px-2 py-4">Searching...</p>}

          {!loading && debouncedQuery.trim() && !hasResults && (
            <p className="text-sm text-slate-500 px-2 py-6 text-center">
              No matching technologies, questions, or notes found for &ldquo;{debouncedQuery}&rdquo;.
            </p>
          )}

          {!debouncedQuery.trim() && (
            <p className="text-xs text-slate-400 px-2 py-4 text-center">
              Type a keyword like &ldquo;Python&rdquo;, &ldquo;GIL&rdquo;, &ldquo;Event Loop&rdquo;, or &ldquo;Closures&rdquo;.
            </p>
          )}

          {results.technologies.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Technologies
              </p>
              {results.technologies.map((tech) => (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => goTo(`/tech/${tech.slug}`)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <BookOpen className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {tech.name}
                    </div>
                    <div className="text-xs text-slate-500 line-clamp-1">
                      {tech.short_description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.questions.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Interview Questions
              </p>
              {results.questions.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goTo(`/tech/${q.technology_slug}#q-${q.id}`)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-1">
                      {q.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {q.technology_name} · {q.difficulty}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.notes.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Study Notes
              </p>
              {results.notes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => goTo(`/tech/${n.technology_slug}/notes/${n.id}`)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-1">
                      {n.title}
                    </div>
                    <div className="text-xs text-slate-500">{n.technology_name}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
