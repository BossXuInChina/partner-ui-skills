import { readFileSync } from 'node:fs';
import { readSteps } from './preview_verify.mjs';

// A requirement specifies ordered operations and exact assertions, independent of step names.
export function planCriteria(criteria, steps, persistent = false, start = 0) {
  if (!Array.isArray(criteria) || !criteria.length) throw new Error('criteria 需要非空数组');
  const ids = new Set();
  let refresh = false;
  const plan = criteria.map(({ id, title, checks }) => {
    if (
      typeof id !== 'string' ||
      !id.trim() ||
      ids.has(id) ||
      typeof title !== 'string' ||
      !title.trim()
    )
      throw new Error('criteria 需要唯一 id 和 title');
    ids.add(id);
    if (
      !Array.isArray(checks) ||
      !/^expect(Record|Row|Field|Value|Error|RowCount)$/.test(readSteps(checks).at(-1)?.action)
    )
      throw new Error(id + ' 需要以行、字段、值、错误或行数断言结束');
    let cursor = start;
    const indexes = [];
    for (const [i, check] of checks.entries()) {
      if (check.action === 'reload') {
        const before = checks.slice(0, i).filter((c) => ['expectRow','expectRecord'].includes(c.action));
        refresh ||= before.some((a) =>
          checks
            .slice(i + 1)
            .some((b) => b.action === a.action && a.key === b.key && a.text === b.text && a.withKey === b.withKey && JSON.stringify(a.cells) === JSON.stringify(b.cells)),
        );
      }
      while (
        cursor < steps.length &&
        !Object.entries(check).every(([k, v]) => k === 'cells' ? JSON.stringify(steps[cursor][k]) === JSON.stringify(v) : steps[cursor][k] === v)
      )
        cursor++;
      if (cursor === steps.length) return { id, title, indexes, missing: check };
      indexes.push(++cursor);
    }
    return { id, title, indexes };
  });
  if (persistent && !refresh)
    throw new Error('持久化需要在同一条件中 reload 前后 expectRow 核对同一编号与状态');
  return plan;
}

export function evaluateCriteria(plan, report) {
  const steps = report.steps ?? [];
  return plan.map(({ id, indexes, missing }) => {
    const span = steps.slice(indexes[0] - 1, indexes.at(-1));
    const status =
      missing ||
      !indexes.length ||
      steps.length < indexes.at(-1) ||
      span.some((s) => s.status === 'blocked' || s.error === 'Step did not run')
        ? 'not-run'
        : span.every((s) => s.status === 'pass')
          ? 'pass'
          : 'fail';
    return {
      id,
      status,
      evidence: indexes.map((i) => ({ step: i, ...(steps[i - 1] ?? { status: 'not-run' }) })),
    };
  });
}

// Opt into a business flow using the requirement file, not a particular template or sample ID.
export const flows = JSON.parse(readFileSync(new URL('./flows.json', import.meta.url), 'utf8'));

export function requiredFlow(input, expected) {
  if (!expected) return;
  if (!Object.hasOwn(flows, expected) || input?.flow !== expected)
    throw new Error('请保留需求声明的 flow: ' + expected);
  const pending = flows[expected].filter(id => !input.criteria?.some(c =>
    c.id === id && c.title?.trim() && Array.isArray(c.checks) && c.checks.length));
  if (pending.length) throw new Error('尚缺业务预期或断言: ' + pending.join(', '));
}

export function businessPlan(input, steps, persistent) {
  if (Array.isArray(input)) return planCriteria(input,steps,persistent);
  const {flow,criteria} = input ?? {};
  if (!Object.hasOwn(flows,flow)) throw new Error('未知 flow，支持 '+Object.keys(flows).join(', '));
  const plan = planCriteria(criteria,steps,true);
  let last = 0;
  for (const stage of flows[flow]) {
    const entry = plan.find(p=>p.id===stage);
    if (!entry) throw new Error(flow+' 缺少验收条件 '+stage);
    // Bind repeated actions to their own phase. The previous end assertion may also
    // establish the starting state for a reload, but a previous click cannot.
    const criterion = criteria.find(c => c.id === stage);
    if (last) {
      const start = stage === 'reload' ? last - 1 : last;
      const [match] = planCriteria([criterion], steps, false, start);
      Object.assign(entry, match);
    }
    if (entry.missing) continue;
    const end = entry.indexes.at(-1);
    if (end<=last) throw new Error(stage+' 需要按业务顺序独立验证，重复断言请补上前置操作');
    if (stage==='reload') {
      const selected=entry.indexes.map(i=>steps[i-1]);
      if (!selected.some(s=>s.action==='reload')) throw new Error('reload 条件须包含实际刷新');
      planCriteria([criteria.find(c=>c.id===stage)],steps,true);
    } else if (!steps.slice(last,end-1).some(s=>['click','press','fill'].includes(s.action))) {
      throw new Error(stage+' 缺少本阶段的新操作，不能复用前一阶段的点击');
    }
    last=end;
  }
  // Track the record across actions, even if the template uses different views.
  const chain = flow === 'approval' ? ['draft','submit','return','resubmit','approve','history']
    : flow === 'assistant' ? ['create','complete'] : ['confirm','cancel'];
  const records = id => criteria.find(c=>c.id===id).checks.filter(c=>['expectRow','expectRecord'].includes(c.action));
  const anchor = records(chain[0]).at(-1);
  if (!anchor || !chain.every(id=>records(id).some(r=>r.key===anchor.key)))
    throw new Error(flow+' 各阶段须用 expectRow 或 expectRecord 跟踪同一编号：'+chain.join('、'));
  const reload = criteria.find(c=>c.id==='reload').checks;
  const pivot = reload.findIndex(c=>c.action==='reload');
  const final = records(flow==='approval' ? 'approve' : chain.at(-1)).filter(r=>r.key===anchor.key).at(-1);
  const outcomes = flow==='booking' ? [final,...records('restore')] : [final];
  const preserved = outcomes.some(outcome=>{
    const same = r=>r.key===outcome.key && r.text===outcome.text && ['expectRow','expectRecord'].includes(r.action);
    return reload.slice(0,pivot).some(same) && reload.slice(pivot+1).some(same);
  });
  if (!preserved) throw new Error('reload 前后须核对业务结果编号和最终状态');
  if (flow==='assistant' && !records('duplicate').some(r=>r.key===anchor.key))
    throw new Error('duplicate 须再次操作旧建议，并核对刚创建的同一任务编号');
  return plan;
}
