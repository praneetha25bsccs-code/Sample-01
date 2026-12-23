import { groupTasks } from '../src/utils/dateUtils';

describe('groupTasks', () => {
  const now = new Date(2026, 11, 22, 10, 0, 0);

  test('returns empty array when no tasks exist', () => {
    expect(groupTasks([], now)).toEqual([]);
  });

  test('groups tasks into Overdue, Due Today, Upcoming, and Completed and sorts by earliest due date', () => {
    const tasks = [
      { id: 'u2', title: 'Pack books', dueDate: '2026-12-28', completed: false },
      { id: 'o2', title: 'Book movers', dueDate: '2026-12-21', completed: false },
      { id: 'c1', title: 'Old done task', dueDate: '2026-12-18', completed: true },
      { id: 't1', title: 'Call landlord', dueDate: '2026-12-22', completed: false },
      { id: 'u1', title: 'Transfer internet', dueDate: '2026-12-24', completed: false },
      { id: 'o1', title: 'Buy boxes', dueDate: '2026-12-19', completed: false },
    ];

    const sections = groupTasks(tasks, now);
    expect(sections.map((s) => s.title)).toEqual([
      'Overdue',
      'Due Today',
      'Upcoming',
      'Completed',
    ]);
    expect(sections[0].data.map((t) => t.id)).toEqual(['o1', 'o2']);
    expect(sections[1].data.map((t) => t.id)).toEqual(['t1']);
    expect(sections[2].data.map((t) => t.id)).toEqual(['u1', 'u2']);
    expect(sections[3].data.map((t) => t.id)).toEqual(['c1']);
  });

  test('hides empty sections', () => {
    const tasks = [
      { id: 't1', title: 'Confirm keys', dueDate: '2026-12-22', completed: false },
      { id: 'c1', title: 'Signed lease', dueDate: '2026-12-15', completed: true },
    ];
    const sections = groupTasks(tasks, now);
    expect(sections.map((s) => s.key)).toEqual(['today', 'completed']);
  });

  test('never places completed tasks with past dates in Overdue', () => {
    const tasks = [
      { id: 'done_past', title: 'Paid deposit', dueDate: '2026-12-01', completed: true },
    ];
    const sections = groupTasks(tasks, now);
    expect(sections).toHaveLength(1);
    expect(sections[0].key).toBe('completed');
    expect(sections[0].data[0].id).toBe('done_past');
  });
});
