import { expect, it } from 'vitest';
import { taskJournal, type FollowUp } from '../mocks/tasks';

it('commits once and keeps old suggestions idempotent after reload', () => {
  let saved: FollowUp[] = [];
  const open = () =>
    taskJournal(
      saved,
      (rows) => {
        saved = rows;
      },
      (rows) => String(rows.length + 1),
    );
  const draft = { suggestion: 's', record: 'r', title: '回访', due: '2030-01-01' };
  const journal = open();
  const validate = () => {};
  expect(() =>
    journal.confirm(draft, () => {
      throw new Error('invalid');
    }),
  ).toThrow('invalid');
  expect(saved).toEqual([]);
  const { task } = journal.confirm(draft, validate);
  expect(journal.confirm({ ...draft, suggestion: 'other' }, validate).created).toBe(false);
  journal.complete(task.id);
  expect(open().confirm(draft, validate)).toEqual({
    created: false,
    task: { ...task, done: true },
  });
  expect(saved).toHaveLength(1);
});

it('does not publish a failed write', () => {
  const journal = taskJournal(
    [],
    () => {
      throw new Error('quota');
    },
    () => 'new',
  );
  expect(() =>
    journal.confirm({ suggestion: 's', record: 'r', title: 'go', due: '' }, () => {}),
  ).toThrow('quota');
  expect(journal.list()).toEqual([]);
});
