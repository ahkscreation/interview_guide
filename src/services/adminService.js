import { NOTES, QUESTIONS, TECHNOLOGIES } from '../data';

let localTechnologies = [...TECHNOLOGIES];
let localQuestions = [...QUESTIONS];
let localNotes = [...NOTES];

export const adminService = {
  async getStats() {
    return {
      total_technologies: localTechnologies.length,
      total_questions: localQuestions.length,
      total_notes: localNotes.length,
      recent_questions: localQuestions.slice(0, 5),
    };
  },

  async getTechnologies() {
    return [...localTechnologies];
  },
  async createTechnology(payload) {
    const created = { id: Date.now(), created_at: new Date().toISOString(), ...payload };
    localTechnologies.push(created);
    return created;
  },
  async updateTechnology(id, payload) {
    localTechnologies = localTechnologies.map((t) => (t.id === id ? { ...t, ...payload } : t));
    return { id, ...payload };
  },
  async deleteTechnology(id) {
    localTechnologies = localTechnologies.filter((t) => t.id !== id);
    return { ok: true, id };
  },

  async getQuestions() {
    return { items: [...localQuestions], total: localQuestions.length };
  },
  async createQuestion(payload) {
    const tech = localTechnologies.find((t) => t.id === Number(payload.technology_id));
    const created = {
      id: Date.now(),
      technology_name: tech?.name || '',
      technology_slug: tech?.slug || '',
      ...payload,
    };
    localQuestions.push(created);
    return created;
  },
  async updateQuestion(id, payload) {
    localQuestions = localQuestions.map((q) => (q.id === id ? { ...q, ...payload } : q));
    return { id, ...payload };
  },
  async deleteQuestion(id) {
    localQuestions = localQuestions.filter((q) => q.id !== id);
    return { ok: true, id };
  },

  async getNotes() {
    return [...localNotes];
  },
  async createNote(payload) {
    const tech = localTechnologies.find((t) => t.id === Number(payload.technology_id));
    const created = {
      id: Date.now(),
      technology_name: tech?.name || '',
      technology_slug: tech?.slug || '',
      ...payload,
    };
    localNotes.push(created);
    return created;
  },
  async updateNote(id, payload) {
    localNotes = localNotes.map((n) => (n.id === id ? { ...n, ...payload } : n));
    return { id, ...payload };
  },
  async deleteNote(id) {
    localNotes = localNotes.filter((n) => n.id !== id);
    return { ok: true, id };
  },
};
