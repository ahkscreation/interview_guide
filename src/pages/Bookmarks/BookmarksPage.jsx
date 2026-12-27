import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, CheckCircle2, HelpCircle, Trash2 } from 'lucide-react';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useProgress } from '../../hooks/useProgress';
import { DifficultyBadge } from '../../components/common/DifficultyBadge';

export default function BookmarksPage() {
  const { bookmarks, toggleQuestionBookmark, toggleNoteBookmark } = useBookmarks();
  const { totalCompletedQuestions, totalCompletedNotes } = useProgress();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Bookmark className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Bookmarks &amp; Progress</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Saved locally in your browser—no account needed.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
            <span className="text-slate-500">Questions Completed</span>
            <p className="text-lg font-bold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> {totalCompletedQuestions}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
            <span className="text-slate-500">Notes Read</span>
            <p className="text-lg font-bold text-indigo-600 flex items-center gap-1">
              <BookOpen className="w-4 h-4" /> {totalCompletedNotes}
            </p>
          </div>
        </div>
      </div>

      {/* Bookmarked Questions */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-500" />
          Saved Questions ({bookmarks.questions.length})
        </h2>
        {bookmarks.questions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
            No bookmarked questions yet. Open any question and click Bookmark to save it here.
          </div>
        ) : (
          <div className="space-y-2.5">
            {bookmarks.questions.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <Link
                  to={`/tech/${q.technology_slug}#q-${q.id}`}
                  className="flex-1 min-w-0"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      {q.technology_name}
                    </span>
                    <DifficultyBadge difficulty={q.difficulty} />
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">
                    {q.title}
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleQuestionBookmark(q)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  aria-label="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarked Notes */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-500" />
          Saved Study Notes ({bookmarks.notes.length})
        </h2>
        {bookmarks.notes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500">
            No bookmarked study notes yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {bookmarks.notes.map((n) => (
              <div
                key={n.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <Link to={`/tech/${n.technology_slug}/notes/${n.id}`} className="flex-1 min-w-0">
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {n.technology_name}
                  </span>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{n.title}</p>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleNoteBookmark(n)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  aria-label="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
