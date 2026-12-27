import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookOpen, CheckCircle2, HelpCircle, Printer, Search } from 'lucide-react';
import { publicService } from '../../services/publicService';
import { DIFFICULTY_LEVELS } from '../../constants/difficulty';
import { TechIcon } from '../../components/common/TechIcon';
import { CodeBlock } from '../../components/questions/CodeBlock';
import { Pagination } from '../../components/common/Pagination';
import { useDebounce } from '../../hooks/useDebounce';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useProgress } from '../../hooks/useProgress';

const NUMBER_COLORS = [
  'border-rose-500 text-rose-600 dark:text-rose-400',
  'border-emerald-600 text-emerald-700 dark:text-emerald-400',
  'border-indigo-600 text-indigo-600 dark:text-indigo-400',
  'border-amber-600 text-amber-600 dark:text-amber-400',
];

const TITLE_COLORS = [
  'text-rose-600 dark:text-rose-400',
  'text-emerald-700 dark:text-emerald-400',
  'text-indigo-700 dark:text-indigo-400',
  'text-amber-700 dark:text-amber-400',
];

export default function TechnologyPage() {
  const { slug } = useParams();
  const [tech, setTech] = useState(null);
  const [activeTab, setActiveTab] = useState('questions');
  const [difficulty, setDifficulty] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [questionsData, setQuestionsData] = useState({ items: [], total: 0, page_size: 20 });
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 200);
  const { isQuestionBookmarked, toggleQuestionBookmark } = useBookmarks();
  const { isQuestionCompleted, toggleQuestionCompleted } = useProgress();

  useEffect(() => {
    let active = true;
    async function loadTech() {
      setLoading(true);
      setError('');
      try {
        const data = await publicService.getTechnologyBySlug(slug);
        if (active) setTech(data);
      } catch {
        if (active) setError('Technology not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTech();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    let active = true;
    async function loadContent() {
      if (!slug) return;
      if (activeTab === 'questions') {
        const res = await publicService.getTechnologyQuestions(slug, {
          difficulty,
          search: debouncedSearch,
          page,
          page_size: 20,
        });
        if (active) setQuestionsData(res);
      } else {
        const res = await publicService.getTechnologyNotes(slug, {
          search: debouncedSearch,
        });
        if (active) setNotes(res);
      }
    }
    loadContent();
    return () => {
      active = false;
    };
  }, [slug, activeTab, difficulty, debouncedSearch, page]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error || !tech) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-lg font-semibold">{error || 'Technology not found'}</p>
        <Link to="/" className="inline-flex items-center gap-2 text-indigo-600 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Technologies
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="no-print flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          All Technologies
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Notes
        </button>
      </div>

      {/* Simple Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
          <TechIcon name={tech.icon} className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {tech.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{tech.short_description}</p>
        </div>
      </div>

      {/* Simple Controls: Tabs + Search + Difficulty */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => {
              setActiveTab('questions');
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'questions'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Questions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'notes'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Study Notes
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-52">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {activeTab === 'questions' && (
            <select
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by difficulty"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
            >
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Notebook-Style Inline Q&A View */}
      {activeTab === 'questions' ? (
        <div className="book-paper-print rounded-2xl border border-paper-border dark:border-paper-darkBorder bg-paper-light dark:bg-paper-dark shadow-book dark:shadow-book-dark p-6 sm:p-10 space-y-8">
          {questionsData.items.length === 0 ? (
            <p className="text-center text-slate-500 py-8">No questions found.</p>
          ) : (
            questionsData.items.map((q, idx) => {
              const num = idx + 1 + (page - 1) * (questionsData.page_size || 20);
              const colorIdx = idx % NUMBER_COLORS.length;
              const answerText = q.simple_explanation || '';
              const lines = answerText
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean);
              const isBulletList = lines.length > 1 || lines[0]?.startsWith('-');
              const bookmarked = isQuestionBookmarked(q.id);
              const completed = isQuestionCompleted(q.id);

              return (
                <section
                  id={`q-${q.id}`}
                  key={q.id}
                  className="pb-7 border-b border-paper-border/80 dark:border-paper-darkBorder last:border-b-0 last:pb-0 scroll-mt-24"
                >
                  {/* Circled Number + Colored Question Title */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold shrink-0 mt-0.5 ${NUMBER_COLORS[colorIdx]}`}
                      >
                        {num}
                      </span>
                      <h2
                        className={`font-serif text-lg sm:text-xl font-bold leading-snug ${TITLE_COLORS[colorIdx]}`}
                      >
                        {q.title}
                      </h2>
                    </div>

                    <div className="no-print flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleQuestionBookmark(q)}
                        title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
                        className={`p-1.5 rounded-lg transition-colors ${
                          bookmarked
                            ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleQuestionCompleted(q.id, tech.slug)}
                        title={completed ? 'Completed' : 'Mark completed'}
                        className={`p-1.5 rounded-lg transition-colors ${
                          completed
                            ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50'
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Arrow + Simple Clean Answer */}
                  <div className="mt-3 pl-3 sm:pl-11 flex items-start gap-2.5">
                    <span className="text-slate-500 dark:text-slate-400 font-bold text-lg leading-7 select-none">
                      &rarr;
                    </span>
                    <div className="flex-1 min-w-0 font-serif text-[15px] sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                      {isBulletList ? (
                        <ul className="space-y-1.5 list-disc pl-5">
                          {lines.map((line, lIdx) => (
                            <li key={lIdx}>{line.replace(/^[-•]\s*/, '')}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>{answerText}</p>
                      )}

                      {q.code_examples && (
                        <div className="mt-3">
                          <CodeBlock
                            code={q.code_examples}
                            language={q.code_language || 'python'}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );
            })
          )}

          <Pagination
            page={page}
            pageSize={questionsData.page_size || 20}
            total={questionsData.total}
            onPageChange={setPage}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {notes.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500">
              No study notes available yet.
            </div>
          ) : (
            notes.map((note) => (
              <Link
                key={note.id}
                to={`/tech/${tech.slug}/notes/${note.id}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{note.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                  {note.summary}
                </p>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
