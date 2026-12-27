import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { publicService } from '../../services/publicService';
import { NoteReader } from '../../components/notes/NoteReader';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useProgress } from '../../hooks/useProgress';

export default function NotesPage() {
  const { slug, noteId } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);

  const { isNoteBookmarked, toggleNoteBookmark } = useBookmarks();
  const { isNoteCompleted, toggleNoteCompleted } = useProgress();

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await publicService.getNoteById(noteId);
        if (active) setNote(data);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [noteId]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!note) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p>Study note not found.</p>
        <Link to={`/tech/${slug}`} className="text-indigo-600 mt-2 inline-block">
          Back to {slug}
        </Link>
      </div>
    );
  }

  const bookmarked = isNoteBookmarked(note.id);
  const completed = isNoteCompleted(note.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="no-print mb-6">
        <Link
          to={`/tech/${slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {note.technology_name}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Topic Sidebar */}
        <aside className="no-print lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 mb-3">
              {note.technology_name} Topics
            </h2>
            <nav className="space-y-1">
              {(note.siblings || []).map((item) => (
                <Link
                  key={item.id}
                  to={`/tech/${slug}/notes/${item.id}`}
                  className={`block px-3 py-2 rounded-xl text-sm transition-colors ${
                    item.id === note.id
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.title}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Note Paper */}
        <div className="lg:col-span-3 space-y-6">
          <article className="book-paper-print rounded-2xl border border-paper-border dark:border-paper-darkBorder bg-paper-light dark:bg-paper-dark shadow-book dark:shadow-book-dark p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-paper-border dark:border-paper-darkBorder">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>{note.technology_name}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {note.reading_time_minutes || 5} min read
                </span>
              </div>

              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleNoteBookmark(note)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    bookmarked
                      ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                  {bookmarked ? 'Saved' : 'Bookmark'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleNoteCompleted(note.id, note.technology_slug)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    completed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {completed ? 'Completed' : 'Mark Read'}
                </button>
              </div>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 mb-4">
              {note.title}
            </h1>
            {note.summary && (
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 italic mb-8">
                {note.summary}
              </p>
            )}

            <NoteReader
              content={note.content}
              codeSnippet={note.code_snippet}
              codeLanguage={note.code_language}
            />
          </article>

          <div className="no-print flex items-center justify-between">
            <button
              type="button"
              disabled={!note.prev_id}
              onClick={() => navigate(`/tech/${slug}/notes/${note.prev_id}`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" /> Previous Note
            </button>
            <button
              type="button"
              disabled={!note.next_id}
              onClick={() => navigate(`/tech/${slug}/notes/${note.next_id}`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium disabled:opacity-40"
            >
              Next Note <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
