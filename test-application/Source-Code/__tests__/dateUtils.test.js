import {
  daysLeft,
  formatDueLabel,
  getStatusColor,
  isDueToday,
  isOverdue,
  parseLocalDate,
  startOfDay,
} from '../src/utils/dateUtils';
import { colors } from '../src/theme/theme';

describe('dateUtils', () => {
  const fixedToday = new Date(2026, 11, 22, 14, 30, 0, 0); // Dec 22, 2026 14:30 local

  test('parseLocalDate treats YYYY-MM-DD as local midnight (no UTC backward shift)', () => {
    const parsed = parseLocalDate('2026-12-22');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(22);
    expect(parsed.getHours()).toBe(0);
    expect(parsed.getMinutes()).toBe(0);
  });

  test('startOfDay zeroes hours, minutes, seconds, and milliseconds', () => {
    const d = startOfDay(new Date(2026, 11, 22, 23, 59, 59, 999));
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(22);
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
    expect(d.getSeconds()).toBe(0);
    expect(d.getMilliseconds()).toBe(0);
  });

  test('daysLeft compares at start of day across midnight boundaries', () => {
    const lateToday = new Date(2026, 11, 22, 23, 59, 0);
    const earlyTomorrow = new Date(2026, 11, 23, 0, 1, 0);
    expect(daysLeft(lateToday, fixedToday)).toBe(0);
    expect(daysLeft(earlyTomorrow, lateToday)).toBe(1);
    expect(daysLeft('2026-12-25', fixedToday)).toBe(3);
    expect(daysLeft('2026-12-20', fixedToday)).toBe(-2);
  });

  test('isOverdue returns false for completed tasks even when date is in the past', () => {
    expect(isOverdue('2026-12-20', false, fixedToday)).toBe(true);
    expect(isOverdue('2026-12-20', true, fixedToday)).toBe(false);
    expect(isOverdue('2026-12-22', false, fixedToday)).toBe(false);
    expect(isOverdue('2026-12-23', false, fixedToday)).toBe(false);
  });

  test('isDueToday matches same calendar day regardless of time of day', () => {
    expect(isDueToday(new Date(2026, 11, 22, 0, 0, 1), fixedToday)).toBe(true);
    expect(isDueToday(new Date(2026, 11, 22, 23, 59, 59), fixedToday)).toBe(true);
    expect(isDueToday('2026-12-22', fixedToday)).toBe(true);
    expect(isDueToday('2026-12-23', fixedToday)).toBe(false);
  });

  test('formatDueLabel returns expected plain-English labels', () => {
    expect(formatDueLabel('2026-12-22', false, fixedToday)).toBe('Due today');
    expect(formatDueLabel('2026-12-23', false, fixedToday)).toBe('Due tomorrow');
    expect(formatDueLabel('2026-12-25', false, fixedToday)).toBe('3 days left');
    expect(formatDueLabel('2026-12-21', false, fixedToday)).toBe('1 day overdue');
    expect(formatDueLabel('2026-12-20', false, fixedToday)).toBe('2 days overdue');
    expect(formatDueLabel('2026-12-20', true, fixedToday)).toBe('Completed');
    expect(formatDueLabel('invalid-date', false, fixedToday)).toBe('No due date');
  });

  test('getStatusColor returns semantic colors and labels', () => {
    expect(getStatusColor({ dueDate: '2026-12-20', completed: true }, fixedToday)).toEqual({
      key: 'completed',
      color: colors.success,
      softColor: colors.successSoft,
      label: 'DONE',
    });
    expect(getStatusColor({ dueDate: '2026-12-20', completed: false }, fixedToday)).toEqual({
      key: 'overdue',
      color: colors.danger,
      softColor: colors.dangerSoft,
      label: 'OVERDUE',
    });
    expect(getStatusColor({ dueDate: '2026-12-22', completed: false }, fixedToday)).toEqual({
      key: 'today',
      color: colors.warning,
      softColor: colors.warningSoft,
      label: 'TODAY',
    });
    expect(getStatusColor({ dueDate: '2026-12-25', completed: false }, fixedToday)).toEqual({
      key: 'upcoming',
      color: colors.primary,
      softColor: colors.primarySoft,
      label: null,
    });
  });
});
