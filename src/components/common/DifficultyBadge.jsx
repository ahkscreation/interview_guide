import { DIFFICULTY_STYLES } from '../../constants/difficulty';
import { formatDifficultyLabel } from '../../utils/formatters';

export function DifficultyBadge({ difficulty }) {
  const key = (difficulty || 'beginner').toLowerCase();
  const classes =
    DIFFICULTY_STYLES[key] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${classes}`}
    >
      {formatDifficultyLabel(difficulty)}
    </span>
  );
}
