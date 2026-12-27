import { NOTES, QUESTIONS, TECHNOLOGIES } from '../data';

function withCounts(tech) {
  const question_count = QUESTIONS.filter(
    (q) => q.technology_slug === tech.slug && q.is_published
  ).length;
  const note_count = NOTES.filter(
    (n) => n.technology_slug === tech.slug && n.is_published
  ).length;
  return { ...tech, question_count, note_count };
}

export const publicService = {
  async getTechnologies(params = {}) {
    let items = TECHNOLOGIES.filter((t) => t.is_published).map(withCounts);
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.short_description.toLowerCase().includes(q)
      );
    }
    return items.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  },

  async getTechnologyBySlug(slug) {
    const tech = TECHNOLOGIES.find((t) => t.slug === slug && t.is_published);
    if (!tech) throw new Error('Technology not found');
    return withCounts(tech);
  },

  async getTechnologyQuestions(slug, params = {}) {
    let items = QUESTIONS.filter(
      (q) => q.technology_slug === slug && q.is_published
    ).sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

    if (params.difficulty && params.difficulty !== 'all') {
      items = items.filter((q) => q.difficulty === params.difficulty);
    }
    if (params.search && params.search.trim()) {
      const s = params.search.toLowerCase();
      items = items.filter(
        (q) =>
          q.title.toLowerCase().includes(s) ||
          q.simple_explanation.toLowerCase().includes(s)
      );
    }

    const page = Number(params.page || 1);
    const pageSize = Number(params.page_size || 20);
    const start = (page - 1) * pageSize;
    return {
      items: items.slice(start, start + pageSize),
      total: items.length,
      page,
      page_size: pageSize,
    };
  },

  async getTechnologyNotes(slug, params = {}) {
    let items = NOTES.filter(
      (n) => n.technology_slug === slug && n.is_published
    ).sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

    if (params.search && params.search.trim()) {
      const s = params.search.toLowerCase();
      items = items.filter(
        (n) => n.title.toLowerCase().includes(s) || (n.summary || '').toLowerCase().includes(s)
      );
    }
    return items;
  },

  async getNoteById(id) {
    const note = NOTES.find((n) => n.id === Number(id) && n.is_published);
    if (!note) throw new Error('Note not found');
    const siblings = NOTES.filter(
      (n) => n.technology_slug === note.technology_slug && n.is_published
    ).sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    const idx = siblings.findIndex((n) => n.id === note.id);
    return {
      ...note,
      prev_id: idx > 0 ? siblings[idx - 1].id : null,
      next_id: idx < siblings.length - 1 ? siblings[idx + 1].id : null,
      siblings: siblings.map((s) => ({ id: s.id, title: s.title })),
    };
  },

  async globalSearch(query) {
    if (!query || !query.trim()) return { technologies: [], questions: [], notes: [] };
    const q = query.toLowerCase();
    return {
      technologies: TECHNOLOGIES.filter(
        (t) =>
          t.is_published &&
          (t.name.toLowerCase().includes(q) || t.short_description.toLowerCase().includes(q))
      ),
      questions: QUESTIONS.filter(
        (item) =>
          item.is_published &&
          (item.title.toLowerCase().includes(q) ||
            item.simple_explanation.toLowerCase().includes(q))
      ),
      notes: NOTES.filter(
        (n) =>
          n.is_published &&
          (n.title.toLowerCase().includes(q) || (n.summary || '').toLowerCase().includes(q))
      ),
    };
  },
};
