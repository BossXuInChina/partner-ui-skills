// Only plain JSON demo records belong here. Keep stored snapshots independent of live Vue state.
function copy<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

export function createJournal<T extends { id: string }>(seed: T[], key?: string) {
  type Entry = { before: T | null; after: T; actor: string; action: string; time: number };
  type State = { rows: T[]; entries: Entry[] };
  const saved = key ? localStorage.getItem(key) : null;
  let state: State = saved ? JSON.parse(saved) : { rows: copy(seed), entries: [] };
  if (!Array.isArray(state.rows) || !Array.isArray(state.entries))
    throw new Error('INVALID_DEMO_STATE');
  return {
    rows: () => copy(state.rows),
    history: (id: string) => copy(state.entries.filter((entry) => entry.after.id === id)),
    commit(row: T, actor: string, action: string) {
      const next = copy(state);
      const index = next.rows.findIndex((item) => item.id === row.id);
      const time = Math.max(Date.now(), (next.entries.at(-1)?.time ?? 0) + 1);
      next.entries.push({
        before: next.rows[index] ?? null,
        after: copy(row),
        actor,
        action,
        time,
      });
      next.rows[index < 0 ? next.rows.length : index] = copy(row);
      if (key) localStorage.setItem(key, JSON.stringify(next));
      state = next;
      return time;
    },
  };
}
