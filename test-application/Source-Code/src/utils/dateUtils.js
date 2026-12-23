import { colors } from '../theme/theme';

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Parses a Date, timestamp, or ISO string into a local Date without UTC date-only drift.
 * Date-only strings like "2026-12-22" are interpreted at local midnight instead of UTC midnight.
 *
 * @param {Date|string|number} value
 * @returns {Date}
 */
export function parseLocalDate(value) {
  if (value instanceof Date) {
    return new Date(value.getTime());
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    const match = DATE_ONLY_REGEX.exec(trimmed);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      return new Date(year, month, day, 0, 0, 0, 0);
    }
  }
  return new Date(value);
}

/**
 * Returns a new Date set to local midnight (00:00:00.000) for the given date.
 *
 * @example
 * startOfDay('2026-12-22T18:45:00.000Z') // Local 2026-12-22/23 at 00:00:00.000
 *
 * @param {Date|string|number} dateInput
 * @returns {Date}
 */
export function startOfDay(dateInput) {
  const d = parseLocalDate(dateInput);
  if (Number.isNaN(d.getTime())) {
    return new Date(NaN);
  }
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

/**
 * Returns the whole number of calendar days from `now` to `dueDate`,
 * comparing at local start-of-day using UTC day indices so DST transitions
 * cannot produce off-by-one results.
 *
 * @example
 * daysLeft('2026-12-25', new Date(2026, 11, 22)) // 3
 * daysLeft('2026-12-20', new Date(2026, 11, 22)) // -2
 *
 * @param {Date|string|number} dueDate
 * @param {Date|string|number} [now=new Date()]
 * @returns {number}
 */
export function daysLeft(dueDate, now = new Date()) {
  const due = startOfDay(dueDate);
  const today = startOfDay(now);
  if (Number.isNaN(due.getTime()) || Number.isNaN(today.getTime())) {
    return 0;
  }
  const dueUtc = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((dueUtc - todayUtc) / MS_PER_DAY);
}

/**
 * Returns true if the dueDate falls strictly before today (at local start-of-day).
 * If a task object is passed as the second optional check (`isTaskCompleted`),
 * completed tasks are never overdue.
 *
 * @example
 * isOverdue('2026-12-20', false, new Date(2026, 11, 22)) // true
 * isOverdue('2026-12-20', true, new Date(2026, 11, 22))  // false
 *
 * @param {Date|string|number} dueDate
 * @param {boolean} [completed=false]
 * @param {Date|string|number} [now=new Date()]
 * @returns {boolean}
 */
export function isOverdue(dueDate, completed = false, now = new Date()) {
  if (completed) {
    return false;
  }
  const d = startOfDay(dueDate);
  if (Number.isNaN(d.getTime())) {
    return false;
  }
  return daysLeft(d, now) < 0;
}

/**
 * Returns true if the dueDate falls on the same local calendar day as `now`.
 *
 * @example
 * isDueToday(new Date(2026, 11, 22, 23, 59), new Date(2026, 11, 22, 0, 1)) // true
 *
 * @param {Date|string|number} dueDate
 * @param {Date|string|number} [now=new Date()]
 * @returns {boolean}
 */
export function isDueToday(dueDate, now = new Date()) {
  const d = startOfDay(dueDate);
  if (Number.isNaN(d.getTime())) {
    return false;
  }
  return daysLeft(d, now) === 0;
}

/**
 * Formats a due date into a human-friendly relative label.
 *
 * @example
 * formatDueLabel('2026-12-22', false, new Date(2026, 11, 22)) // 'Due today'
 * formatDueLabel('2026-12-23', false, new Date(2026, 11, 22)) // 'Due tomorrow'
 * formatDueLabel('2026-12-25', false, new Date(2026, 11, 22)) // '3 days left'
 * formatDueLabel('2026-12-20', false, new Date(2026, 11, 22)) // '2 days overdue'
 *
 * @param {Date|string|number} dueDate
 * @param {boolean} [completed=false]
 * @param {Date|string|number} [now=new Date()]
 * @returns {string}
 */
export function formatDueLabel(dueDate, completed = false, now = new Date()) {
  const d = startOfDay(dueDate);
  if (Number.isNaN(d.getTime())) {
    return 'No due date';
  }
  if (completed) {
    return 'Completed';
  }
  const diff = daysLeft(d, now);
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  if (diff > 1) return `${diff} days left`;
  const overdueDays = Math.abs(diff);
  return overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`;
}

/**
 * Formats a Date into a short readable string, e.g., "Tue, Dec 22, 2026".
 * @param {Date|string|number} dateInput
 * @returns {string}
 */
export function formatDisplayDate(dateInput) {
  const d = parseLocalDate(dateInput);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns tomorrow at local start-of-day as a Date.
 * @param {Date|string|number} [now=new Date()]
 * @returns {Date}
 */
export function getTomorrow(now = new Date()) {
  const today = startOfDay(now);
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 0, 0, 0, 0);
}

/**
 * Returns semantic status metadata (border/text/badge colors & status key) for a task.
 * @param {{ dueDate?: string|Date|number, completed?: boolean }} task
 * @param {Date|string|number} [now=new Date()]
 * @returns {{ key: 'completed'|'overdue'|'today'|'upcoming', color: string, softColor: string, label: string|null }}
 */
export function getStatusColor(task, now = new Date()) {
  if (task?.completed) {
    return {
      key: 'completed',
      color: colors.success,
      softColor: colors.successSoft,
      label: 'DONE',
    };
  }
  if (isOverdue(task?.dueDate, false, now)) {
    return {
      key: 'overdue',
      color: colors.danger,
      softColor: colors.dangerSoft,
      label: 'OVERDUE',
    };
  }
  if (isDueToday(task?.dueDate, now)) {
    return {
      key: 'today',
      color: colors.warning,
      softColor: colors.warningSoft,
      label: 'TODAY',
    };
  }
  return {
    key: 'upcoming',
    color: colors.primary,
    softColor: colors.primarySoft,
    label: null,
  };
}

function compareByDueDateAsc(a, b) {
  const timeA = startOfDay(a?.dueDate).getTime();
  const timeB = startOfDay(b?.dueDate).getTime();
  const safeA = Number.isNaN(timeA) ? Number.MAX_SAFE_INTEGER : timeA;
  const safeB = Number.isNaN(timeB) ? Number.MAX_SAFE_INTEGER : timeB;
  if (safeA !== safeB) {
    return safeA - safeB;
  }
  return String(a?.title ?? '').localeCompare(String(b?.title ?? ''));
}

/**
 * Pure function that groups tasks into SectionList sections:
 * Overdue, Due Today, Upcoming, Completed.
 * Empty sections are omitted, and each section is sorted by earliest due date.
 *
 * @param {Array<object>} tasks
 * @param {Date|string|number} [now=new Date()]
 * @returns {Array<{ key: string, title: string, color: string, data: Array<object> }>}
 */
export function groupTasks(tasks = [], now = new Date()) {
  const buckets = {
    overdue: [],
    today: [],
    upcoming: [],
    completed: [],
  };

  for (const task of tasks) {
    if (!task) continue;
    if (task.completed) {
      buckets.completed.push(task);
    } else if (isOverdue(task.dueDate, false, now)) {
      buckets.overdue.push(task);
    } else if (isDueToday(task.dueDate, now)) {
      buckets.today.push(task);
    } else {
      buckets.upcoming.push(task);
    }
  }

  const sections = [
    { key: 'overdue', title: 'Overdue', color: colors.danger, data: buckets.overdue.sort(compareByDueDateAsc) },
    { key: 'today', title: 'Due Today', color: colors.warning, data: buckets.today.sort(compareByDueDateAsc) },
    { key: 'upcoming', title: 'Upcoming', color: colors.primary, data: buckets.upcoming.sort(compareByDueDateAsc) },
    { key: 'completed', title: 'Completed', color: colors.success, data: buckets.completed.sort(compareByDueDateAsc) },
  ];

  return sections.filter((section) => section.data.length > 0);
}
