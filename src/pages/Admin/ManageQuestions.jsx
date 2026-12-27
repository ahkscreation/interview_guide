import { useEffect, useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { DifficultyBadge } from '../../components/common/DifficultyBadge';
import { TechIcon } from '../../components/common/TechIcon';
import { slugify } from '../../utils/formatters';

const EMPTY_Q = {
  technology_id: '',
  title: '',
  slug: '',
  simple_explanation: '',
  code_examples: '',
  code_language: 'python',
  difficulty: 'beginner',
  display_order: 1,
  is_published: true,
  tags: '',
};

export default function ManageQuestions() {
  const [questions, setQuestions] = useState([]);
  const [technologies, setTechnologies] = useState([]);
  const [selectedTechId, setSelectedTechId] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_Q);
  const { showToast } = useToast();

  useEffect(() => {
    Promise.all([adminService.getQuestions({ page_size: 200 }), adminService.getTechnologies()]).then(
      ([qRes, techs]) => {
        setQuestions(qRes.items || []);
        setTechnologies(techs);
      }
    );
  }, []);

  const countByTech = useMemo(() => {
    const counts = {};
    for (const q of questions) {
      counts[q.technology_id] = (counts[q.technology_id] || 0) + 1;
    }
    return counts;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (selectedTechId !== 'all' && Number(q.technology_id) !== Number(selectedTechId)) {
        return false;
      }
      if (search.trim()) {
        const s = search.toLowerCase();
        return (
          q.title.toLowerCase().includes(s) ||
          (q.simple_explanation || '').toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [questions, selectedTechId, search]);

  const groupedByTech = useMemo(() => {
    const techsToShow =
      selectedTechId === 'all'
        ? technologies
        : technologies.filter((t) => Number(t.id) === Number(selectedTechId));

    return techsToShow
      .map((tech) => ({
        tech,
        items: filteredQuestions
          .filter((q) => Number(q.technology_id) === Number(tech.id))
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
      }))
      .filter((group) => selectedTechId !== 'all' || group.items.length > 0 || !search.trim());
  }, [technologies, filteredQuestions, selectedTechId, search]);

  const openCreate = (techIdOverride = null) => {
    const targetTechId =
      techIdOverride ||
      (selectedTechId !== 'all' ? Number(selectedTechId) : technologies[0]?.id || '');
    const existingCount = countByTech[targetTechId] || 0;
    setEditingId(null);
    setForm({
      ...EMPTY_Q,
      technology_id: targetTechId,
      display_order: existingCount + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (q) => {
    setEditingId(q.id);
    setForm({
      ...EMPTY_Q,
      ...q,
      tags: Array.isArray(q.tags) ? q.tags.join(', ') : q.tags || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      technology_id: Number(form.technology_id),
      display_order: Number(form.display_order) || 1,
      slug: form.slug || slugify(form.title),
      tags: String(form.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (editingId) {
        const updated = await adminService.updateQuestion(editingId, payload);
        setQuestions((prev) => prev.map((q) => (q.id === editingId ? { ...q, ...updated } : q)));
        showToast('Question updated');
      } else {
        const created = await adminService.createQuestion(payload);
        setQuestions((prev) => [...prev, created]);
        showToast('Question created');
      }
      setModalOpen(false);
    } catch {
      showToast('Failed to save question', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminService.deleteQuestion(deleteTarget.id);
    setQuestions((prev) => prev.filter((q) => q.id !== deleteTarget.id));
    showToast('Question deleted');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage Questions</h1>
          <p className="text-sm text-slate-500">
            View and manage interview questions organized by technology.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreate()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </div>

      {/* Technology Filter Pills + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTechId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              selectedTechId === 'all'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            All ({questions.length})
          </button>
          {technologies.map((tech) => (
            <button
              key={tech.id}
              type="button"
              onClick={() => setSelectedTechId(String(tech.id))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                Number(selectedTechId) === Number(tech.id)
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{tech.name}</span>
              <span className="opacity-75">({countByTech[tech.id] || 0})</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Technology-Wise Question Sections */}
      <div className="space-y-6">
        {groupedByTech.map(({ tech, items }) => (
          <div
            key={tech.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <TechIcon name={tech.icon} className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-bold text-sm sm:text-base">{tech.name}</h2>
                  <p className="text-xs text-slate-500">{items.length} questions</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openCreate(tech.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add to {tech.name}
              </button>
            </div>

            {items.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                No questions for {tech.name} yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-slate-100 dark:border-slate-800 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5 w-14">#</th>
                      <th className="px-4 py-2.5">Question</th>
                      <th className="px-4 py-2.5">Difficulty</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((q) => (
                      <tr key={q.id}>
                        <td className="px-4 py-3 text-xs font-mono text-slate-400">
                          {q.display_order}
                        </td>
                        <td className="px-4 py-3 font-medium max-w-lg truncate">{q.title}</td>
                        <td className="px-4 py-3">
                          <DifficultyBadge difficulty={q.difficulty} />
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              q.is_published
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {q.is_published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => openEdit(q)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            aria-label="Edit question"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(q)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            aria-label="Delete question"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4">
              {editingId ? 'Edit Question' : 'New Interview Question'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium mb-1">Technology</label>
                  <select
                    value={form.technology_id}
                    onChange={(e) => setForm({ ...form, technology_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {technologies.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Difficulty</label>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={form.display_order}
                    onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Question Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">
                  Answer (use `- ` per line for bullet points)
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.simple_explanation}
                  onChange={(e) => setForm({ ...form, simple_explanation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Code Example (optional)</label>
                  <textarea
                    rows={4}
                    value={form.code_examples}
                    onChange={(e) => setForm({ ...form, code_examples: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Code Language</label>
                  <select
                    value={form.code_language}
                    onChange={(e) => setForm({ ...form, code_language: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="sql">SQL</option>
                    <option value="bash">Bash</option>
                    <option value="jsx">JSX</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Tags (comma-separated)</label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="memory, async, decorators"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                />
              </div>

              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                <span>Published</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white">
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Question"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
