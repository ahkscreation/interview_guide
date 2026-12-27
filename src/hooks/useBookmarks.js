import { useCallback, useState } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';

const DEFAULT_BOOKMARKS = { questions: [], notes: [] };

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(() =>
    getStorageItem(STORAGE_KEYS.BOOKMARKS, DEFAULT_BOOKMARKS)
  );

  const isQuestionBookmarked = useCallback(
    (id) => bookmarks.questions.some((q) => q.id === id),
    [bookmarks.questions]
  );

  const isNoteBookmarked = useCallback(
    (id) => bookmarks.notes.some((n) => n.id === id),
    [bookmarks.notes]
  );

  const toggleQuestionBookmark = useCallback((questionMeta) => {
    setBookmarks((prev) => {
      const exists = prev.questions.some((q) => q.id === questionMeta.id);
      const nextQuestions = exists
        ? prev.questions.filter((q) => q.id !== questionMeta.id)
        : [
            {
              id: questionMeta.id,
              title: questionMeta.title,
              difficulty: questionMeta.difficulty,
              technology_slug: questionMeta.technology_slug,
              technology_name: questionMeta.technology_name,
              savedAt: new Date().toISOString(),
            },
            ...prev.questions,
          ];
      const next = { ...prev, questions: nextQuestions };
      setStorageItem(STORAGE_KEYS.BOOKMARKS, next);
      return next;
    });
  }, []);

  const toggleNoteBookmark = useCallback((noteMeta) => {
    setBookmarks((prev) => {
      const exists = prev.notes.some((n) => n.id === noteMeta.id);
      const nextNotes = exists
        ? prev.notes.filter((n) => n.id !== noteMeta.id)
        : [
            {
              id: noteMeta.id,
              title: noteMeta.title,
              technology_slug: noteMeta.technology_slug,
              technology_name: noteMeta.technology_name,
              savedAt: new Date().toISOString(),
            },
            ...prev.notes,
          ];
      const next = { ...prev, notes: nextNotes };
      setStorageItem(STORAGE_KEYS.BOOKMARKS, next);
      return next;
    });
  }, []);

  return {
    bookmarks,
    isQuestionBookmarked,
    isNoteBookmarked,
    toggleQuestionBookmark,
    toggleNoteBookmark,
  };
}
