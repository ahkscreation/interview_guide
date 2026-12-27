import { useEffect, useState } from 'react';
import { Edit2, Eye, Plus, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { NoteReader } from '../../components/notes/NoteReader';
import { slugify } from '../../utils/formatters';

const EMPTY_NOTE = {
  technology_id: '',
  title: '',
  slug: '',
  summary: '',
  content: '## Topic Overview\n\nWrite structured study notes here...\n\n- Key point 1\n- Key point 2',
  code_snippet: '',
  code_language: 'python',
  reading_time_minutes: 5,
  display_order: 1,
  is_published: true,
};

export default function ManageNotes() {
  const [notes, setNotes] = useState([]);
  const [technologies, setTechnologies] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_NOTE);
  const { showToast } = useToast();

  useEffect(() => {
    Promise.all([adminService.getNotes(), adminService.getTechnologies()]).then(([n, t]) => {
      setNotes(n);
      setTechnologies(t);
    });
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setPreviewMode(false);
    setForm({
      ...EMPTY_NOTE,
      technology_id: technologies[0]?.id || '',
      display_order: notes.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setEditingId(note.id);
    setPreviewMode(false);
    setForm({ ...EMPTY_NOTE, ...note });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      technology_id: Number(form.technology_id),
      slug: form.slug || slugify(form.title),
    };
    try {
      if (editingId) {
        const updated = await adminService.updateNote(editingId, payload);
        setNotes((prev) => prev.map((n) => (n.id === editingId ? { ...n, ...updated } : n)));
        showToast('Study note updated');
      } else {
        const created = await adminService.createNote(payload);
        setNotes((prev) => [created, ...prev]);
        showToast('Study note created');
      }
      setModalOpen(false);
    } catch {
      showToast('Failed to save note', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminService.deleteNote(deleteTarget.id);
    setNotes((prev) => prev.filter((n) => n.id !== deleteTarget.id));
    showToast('Study note deleted');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage Study Notes</h1>
          <p className="text-sm text-slate-500">Author and preview topic-wise technical notes.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add Study Note
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Technology</th>
              <th className="px-4 py-3">Read Time</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {notes.map((note) => (
              <tr key={note.id}>
                <td className="px-4 py-3 font-medium">{note.title}</td>
                <td className="px-4 py-3 text-slate-500">
                  {note.technology_name ||
                    technologies.find((t) => t.id === note.technology_id)?.name}
                </td>
                <td className="px-4 py-3">{note.reading_time_minutes} min</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      note.is_published
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {note.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(note)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(note)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full p-6 border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                {editingId ? 'Edit Study Note' : 'New Study Note'}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewMode((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700"
              >
                <Eye className="w-3.5 h-3.5" />
                {previewMode ? 'Back to Editor' : 'Preview Note'}
              </button>
            </div>

            {previewMode ? (
              <div className="rounded-xl border border-paper-border dark:border-paper-darkBorder bg-paper-light dark:bg-paper-dark p-6">
                <h1 className="font-serif text-2xl font-bold mb-4">{form.title || 'Untitled'}</h1>
                <NoteReader
                  content={form.content}
                  codeSnippet={form.code_snippet}
                  codeLanguage={form.code_language}
                />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    <label className="block font-medium mb-1">Title</label>
                    <input
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium mb-1">Summary</label>
                  <input
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-1">
                    Content (Markdown headings, lists, tables, inline code)
                  </label>
                  <textarea
                    rows={8}
                    required
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-1">Code Snippet</label>
                  <textarea
                    rows={4}
                    value={form.code_snippet}
                    onChange={(e) => setForm({ ...form, code_snippet: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent font-mono text-xs"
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
                    Save Note
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Study Note"
        message={`Delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
