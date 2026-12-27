import { useCallback, useState } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';

const DEFAULT_PROGRESS = { completedQuestions: {}, completedNotes: {} };

export function useProgress() {
  const [progress, setProgress] = useState(() =>
    getStorageItem(STORAGE_KEYS.PROGRESS, DEFAULT_PROGRESS)
  );

  const isQuestionCompleted = useCallback(
    (id) => Boolean(progress.completedQuestions[id]),
    [progress.completedQuestions]
  );

  const isNoteCompleted = useCallback(
    (id) => Boolean(progress.completedNotes[id]),
    [progress.completedNotes]
  );

  const toggleQuestionCompleted = useCallback((id, technologySlug) => {
    setProgress((prev) => {
      const nextMap = { ...prev.completedQuestions };
      if (nextMap[id]) {
        delete nextMap[id];
      } else {
        nextMap[id] = { technologySlug, completedAt: new Date().toISOString() };
      }
      const next = { ...prev, completedQuestions: nextMap };
      setStorageItem(STORAGE_KEYS.PROGRESS, next);
      return next;
    });
  }, []);

  const toggleNoteCompleted = useCallback((id, technologySlug) => {
    setProgress((prev) => {
      const nextMap = { ...prev.completedNotes };
      if (nextMap[id]) {
        delete nextMap[id];
      } else {
        nextMap[id] = { technologySlug, completedAt: new Date().toISOString() };
      }
      const next = { ...prev, completedNotes: nextMap };
      setStorageItem(STORAGE_KEYS.PROGRESS, next);
      return next;
    });
  }, []);

  const getTechCompletedCount = useCallback(
    (technologySlug) => {
      return Object.values(progress.completedQuestions).filter(
        (item) => item.technologySlug === technologySlug
      ).length;
    },
    [progress.completedQuestions]
  );

  const totalCompletedQuestions = Object.keys(progress.completedQuestions).length;
  const totalCompletedNotes = Object.keys(progress.completedNotes).length;

  return {
    progress,
    isQuestionCompleted,
    isNoteCompleted,
    toggleQuestionCompleted,
    toggleNoteCompleted,
    getTechCompletedCount,
    totalCompletedQuestions,
    totalCompletedNotes,
  };
}
