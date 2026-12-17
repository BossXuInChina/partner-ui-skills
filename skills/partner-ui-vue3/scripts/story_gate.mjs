import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createRequire } from 'node:module';
const { babelParse } = createRequire(import.meta.url)('./preview-toolchain/compiler-sfc.cjs');

function storyUsers(source) {
  try {
    const declarations = babelParse(source, {
      sourceType: 'module',
      plugins: ['typescript'],
    }).program.body.flatMap((node) => (node.declaration ?? node).declarations ?? []);
    const guide = declarations.find((node) => node.id.name === 'guide')?.init;
    const users = guide?.properties?.find((p) => (p.key?.name ?? p.key?.value) === 'users')?.value;
    if (
      users?.type === 'ArrayExpression' &&
      users.elements.every((el) => el?.type === 'StringLiteral')
    )
      return users.elements.map((el) => el.value);
  } catch {
    /* Report invalid guide configuration in preflight. */
  }
  return null;
}

export function workflowIssues(users, steps, approval) {
  if (!users) return ['在 guide.ts 中保留 guide.users 字符串数组，无角色时用 []'];
  if (users.length < 2) return [];
  const issues = [];
  const states = new Map();
  let actor = users[0],
    switched = false,
    changed = false;
  for (const [i, step] of steps.entries()) {
    if (
      step.action === 'click' &&
      steps[i - 1]?.action === 'click' &&
      steps[i - 1].selector === '.story-handle' &&
      (!step.scope || step.scope === 'story-panel') &&
      users.includes(step.text)
    ) {
      switched ||= actor !== step.text;
      actor = step.text;
    }
    if (step.action === 'reload') actor = users[0];
    if (step.action !== 'expectRow') continue;
    const prev = states.get(step.key);
    if (prev && prev.actor !== actor && prev.text !== step.text) changed = true;
    states.set(step.key, { actor, text: step.text });
  }
  if (!switched) issues.push('多角色步骤需要点击 .story-handle 后按 text 选择另一身份');
  if (approval && !changed)
    issues.push('审批流应在不同身份下用 expectRow 核对同一单号变化前后的不同状态');
  return issues;
}

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const text = (path) => (existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : '');

export function storyGate(root, steps) {
  const pages = resolve(root, 'pages/workbench-multipage');
  const preview = resolve(root, 'preview-entry');
  if (
    !existsSync(pages) ||
    (!['guide.ts', 'StoryControl.vue', 'mountStory.ts'].some((f) =>
      existsSync(resolve(preview, f)),
    ) &&
      !existsSync(resolve(pages, 'WorkbenchPageShell.vue')))
  )
    return null;
  const issues = [];
  const page = text(resolve(pages, 'Page.vue'));
  for (const [file, original] of [
    [resolve(pages, 'WorkbenchPageShell.vue'), 'story/WorkbenchPageShell.vue'],
    [resolve(root, 'styles/layout.css'), 'templates/shared/layout.css'],
    [resolve(preview, 'StoryControl.vue'), 'story/StoryControl.vue'],
    [
      resolve(preview, 'mountStory.ts'),
      existsSync(resolve(pages, 'storyStorage.ts'))
        ? 'story/mountStoredStory.ts'
        : 'story/mountStory.ts',
    ],
  ]) {
    if (!text(file) || text(file) !== text(resolve(assets, original)))
      issues.push('恢复模板文件 ' + original);
  }
  if (!/<WorkbenchPageShell[\s>]/.test(page) || /<Workbench(?:TopNav|Footer)\b/.test(page))
    issues.push('Page.vue 使用 WorkbenchPageShell，禁止重复公共导航和页脚');
  const guide = text(resolve(preview, 'guide.ts'));
  if (!guide || guide.includes('伙伴激励申报与审批'))
    issues.push('在 preview-entry/guide.ts 替换示例说明、角色和步骤');
  else issues.push(...workflowIssues(storyUsers(guide), steps, /审批|驳回|审核|补正/.test(guide)));
  const files = readdirSync(pages, { recursive: true });
  const tests = files.filter((f) => /\.(test|spec)\.ts$/.test(f));
  if (
    !tests.length ||
    tests.some((f) =>
      /ORD-2026-1001|updates order status and recalculates metrics across pages/.test(
        text(resolve(pages, f)),
      ),
    )
  )
    issues.push('请替换模板订单测试，验证当前业务的状态变化与失败路径');
  if (
    !steps.some(
      (s, i) => s.action === 'expectRow' && steps.slice(0, i).some((x) => x.action === 'click'),
    )
  )
    issues.push('点击后用 expectRow 核对目标业务行和状态，全文匹配不能证明操作成功');
  if (steps.some((step) => /^text=/.test(step.selector ?? '')))
    issues.push('selector 只接受 CSS。文字点击使用 {"action":"click","text":"按钮文字"}');
  return issues;
}
