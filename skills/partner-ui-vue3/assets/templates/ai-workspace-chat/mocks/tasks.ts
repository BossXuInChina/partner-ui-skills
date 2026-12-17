// Optional local adapter. Create one per story. Supply a durable, namespaced store for reloads.
export interface TaskDraft {
  suggestion: string;
  record: string;
  title: string;
  due: string;
}
export interface FollowUp extends TaskDraft {
  id: string;
  done: boolean;
}

export function taskJournal(
  initial: readonly FollowUp[],
  save: (next: FollowUp[]) => void,
  nextId: (rows: readonly FollowUp[]) => string,
) {
  let rows = initial.map((row) => ({ ...row }));
  function publish(next: FollowUp[]) {
    save(next.map((row) => ({ ...row })));
    rows = next;
  }
  return {
    list: () => rows.map((row) => ({ ...row })),
    confirm(draft: TaskDraft, validate: (draft: TaskDraft) => void) {
      const prior =
        rows.find((row) => row.suggestion === draft.suggestion) ??
        rows.find((row) => !row.done && row.record === draft.record);
      if (prior) return { created: false, task: { ...prior } };
      validate(draft);
      const id = nextId(rows.map((row) => ({ ...row })));
      if (!id || rows.some((row) => row.id === id)) throw new Error('任务编号无效或重复');
      const task = { ...draft, id, done: false };
      publish([...rows, task]);
      return { created: true, task: { ...task } };
    },
    complete(id: string) {
      const task = rows.find((row) => row.id === id);
      if (!task) throw new Error('任务不存在');
      if (!task.done) publish(rows.map((row) => (row.id === id ? { ...row, done: true } : row)));
    },
  };
}
