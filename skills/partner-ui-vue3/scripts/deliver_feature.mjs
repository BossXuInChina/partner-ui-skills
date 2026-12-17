#!/usr/bin/env node
// Run on a trusted local feature. Executes its tests and Vite build in a disposable project.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync, readdirSync, renameSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { exportFeatureProject } from './export_project.mjs';
import { buildOfflinePreview } from './preview_sfc.mjs';
import { auditDelivery,digest,handoffDigest,visualIssues } from './audit_delivery.mjs';
import { businessPlan, evaluateCriteria, requiredFlow } from './acceptance.mjs';
import { readSteps, verifyPreviewHtml } from './preview_verify.mjs';

import { publicUiFindings } from './check_vue.mjs';
import { storyGate } from './story_gate.mjs';
const scripts = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFileSync(path, 'utf8');
const { parse, babelParse, walk } = createRequire(import.meta.url)(
  './preview-toolchain/compiler-sfc.cjs',
);

function locations(root) {
  const rows = new Map();
  const manifest = JSON.parse(read(resolve(root, 'delivery.json')));
  const files = new Set([...manifest.pages, ...manifest.customComponents].map((item) => item.file));
  const visit = (node, names, file) => {
    if (node.type === 1) {
      const tag = node.tag.replace(/(^|-)(\w)/g, (_, dash, c) => c.toUpperCase());
      if (names.has(tag)) record(names.get(tag), file, node.loc.start.line);
    }
    for (const child of node.children ?? []) visit(child, names, file);
  };
  function record(name, file, line) {
    const key = name + ' | ' + file;
    if (!rows.has(key)) rows.set(key, new Set());
    rows.get(key).add(line);
  }
  for (const file of files) {
    if (!file.endsWith('.vue')) continue;
    const path = resolve(root, file);
    if (!path.startsWith(root + sep)) throw new Error('Invalid component file');
    const { descriptor } = parse(read(path), { filename: file });
    const names = new Map();
    for (const block of [descriptor.script, descriptor.scriptSetup].filter(Boolean)) {
      const ast = babelParse(block.content, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx'],
      });
      for (const node of ast.program.body) {
        if (node.type !== 'ImportDeclaration' || node.importKind === 'type') continue;
        for (const spec of node.specifiers) {
          const name = spec.imported?.name ?? spec.local.name;
          if (/^[A-Z]/.test(name)) names.set(spec.local.name, name);
        }
      }
      walk(ast, {
        enter(node) {
          if (
            node.type === 'CallExpression' &&
            node.callee.name === 'h' &&
            names.has(node.arguments[0]?.name)
          )
            record(
              names.get(node.arguments[0].name),
              file,
              block.loc.start.line + node.loc.start.line - 1,
            );
        },
      });
    }
    if (descriptor.template?.ast) visit(descriptor.template.ast, names, file);
  }
  const table = [...rows]
    .sort()
    .map(([key, lines]) => '| ' + key + ' | ' + [...lines].join(', ') + ' |');
  return [
    '# 业务组件调用位置',
    '',
    '相对 project/src/feature，列出业务页面和本地组件中可静态解析的直接调用。动态组件和预览入口需另行核对。',
    '',
    '| 组件 | 文件 | 行号 |',
    '|---|---|---|',
    ...table,
    '',
  ].join('\n');
}

const usage =
  'node scripts/deliver_feature.mjs --feature <trusted-feature> --out <new-directory> [--steps <steps.json>] [--criteria <criteria.json>] or --checkpoint --feature <trusted-feature> or --preflight --feature <trusted-feature> --steps <steps.json>';
function installArgs() {
  return ['install', '--frozen-lockfile', '--prefer-offline', '--fetch-retries=1'];
}
const { values } = parseArgs({
  options: {
    feature: { type: 'string' },
    out: { type: 'string' },
    steps: { type: 'string' },
    criteria: { type: 'string' },
    help: { type: 'boolean' },
    preflight: { type: 'boolean' },
    checkpoint: { type: 'boolean' },
    resume: { type: 'boolean' },
  },
});
if (values.help) {
  console.log(usage);
  process.exit(0);
}
if (values.feature) {
  for(const name of ['steps','criteria']) {
    const file=resolve(values.feature,name+'.json');
    if(!values[name] && existsSync(file)) values[name]=file;
  }
}
// A disposable, early engineering check. Never writes to the feature or produces a handoff.
if (values.checkpoint) {
  if (!values.feature || values.resume || values.out || values.preflight) throw new Error(usage);
  const tmp = mkdtempSync(resolve(tmpdir(), 'partner-check-'));
  try {
    const feature = realpathSync(values.feature);
    const cwd = resolve(tmp, 'project');
    exportFeatureProject({feature, out:cwd});
    const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
    const failures = [];
    function check(command, args) {
      const child = spawnSync(command, args, {cwd,stdio:'inherit',timeout:300000});
      if (child.status === 0) return true;
      failures.push(args.join(' '));
      if (child.error) console.error(child.error.message);
      return false;
    }
    check(process.execPath, [resolve(scripts,'check_vue.mjs'), feature, '--types']);
    if (check(pnpm, installArgs())) {
      for (const script of ['typecheck','lint','test:unit']) check(pnpm,['run',script]);
    }
    const preview = await buildOfflinePreview({directory:feature,out:resolve(tmp,'preview'),single:true});
    for (const primary of [1280,1440]) {
      const report = await verifyPreviewHtml({html:preview.htmlPath,primary,evidenceDir:tmp});
      const issues = report.viewports[0]?.quality?.issues;
      if (report.status !== 'pass' || !issues || issues.length) {
        failures.push(primary + ' ' + (issues?.join(' ') || report.reason || report.viewports[0]?.error || report.status));
      }
    }
    const flow = JSON.parse(read(resolve(feature,'delivery.json'))).acceptanceFlow;
    if (flow) {
      try { requiredFlow(values.criteria && JSON.parse(read(values.criteria)), flow); }
      catch (error) { console.log('待交付:', error.message); }
    }
    console.log('CHECKPOINT:', failures.length ? failures : 'pass', '仅首屏和工程抽查，未验收业务');
    if (failures.length) process.exitCode = 1;
  } finally {
    rmSync(tmp,{recursive:true,force:true});
  }
  process.exit(process.exitCode || 0);
}
const criteriaSource = values.criteria ? read(values.criteria) : null;
function acceptance(root, actions, issues, includePending = true) {
  for (const f of publicUiFindings(root)) if (includePending || f.rule !== "UI_GAP") issues.push(f.file + ':' + f.line + ' ' + f.message);
  const manifest = JSON.parse(read(resolve(root,'delivery.json')));
  const page = resolve(root,'pages',manifest.template,'Page.vue');
  if (!page.startsWith(root+sep)) throw new Error('Invalid page path');
  if(manifest.templatePageSha256 && digest(readFileSync(page))===manifest.templatePageSha256)
    issues.push('Page.vue 仍是生成模板，请实现业务页面');
  const persistent = existsSync(resolve(root, 'pages/workbench-multipage/storyStorage.ts'));
  if (!actions.some(a=>a.capture) && !existsSync(resolve(root,'preview-entry/mountStory.ts')))
    issues.push('在关键状态的步骤标 capture:true 以保存截图');
  if (!values.criteria) {
    issues.push('交付缺少 criteria.json，见 engineering-handoff.md');
    return [];
  }
  const input=JSON.parse(criteriaSource);
  requiredFlow(input, manifest.acceptanceFlow);
  const plan = businessPlan(input,actions,persistent);
  for (const item of plan)
    if (item.missing) issues.push(item.id + ' 缺少步骤 ' + JSON.stringify(item.missing));
  return plan;
}
if (values.preflight) {
  if (!values.feature) throw new Error(usage);
  const parsed = values.steps ? JSON.parse(read(values.steps)) : [];
  const actions = Array.isArray(parsed) ? parsed : parsed.steps;
  if (!Array.isArray(actions)) throw new Error('STEPS_INVALID');
  const issues = storyGate(realpathSync(values.feature), readSteps(actions)) ?? [];
  if (!values.steps) issues.push('请在功能根目录写 steps.json，见 references/recipes/engineering-handoff.md');
  try {
    acceptance(realpathSync(values.feature), readSteps(actions), issues);
  } catch (error) {
    issues.push(error.message);
  }
  console.log(
    JSON.stringify({ preflight: issues.length ? 'incomplete' : 'pass', issues }, null, 2),
  );
  process.exitCode = issues.length ? 1 : 0;
  process.exit(process.exitCode);
}
if (!values.feature || !values.out) throw new Error(usage);
const feature = realpathSync(values.feature);
const out = resolve(realpathSync(dirname(values.out)), basename(values.out));
for (const root of [feature, dirname(scripts)]) {
  if (out === root || out.startsWith(root + sep)) throw new Error('OUTPUT_OVERLAP');
}
// Resume interrupted runs only. Never overwrite a completed or failed delivery.
const checkpoint=resolve(out,'progress.json');
function treeHash(folder) {
  const items=[];
  function walk(dir) {
    for(const entry of readdirSync(resolve(folder,dir),{withFileTypes:true})) {
      if (['node_modules','.git','.DS_Store'].includes(entry.name)) continue;
      const path=dir ? dir+'/'+entry.name : entry.name;
      if(entry.isDirectory()) walk(path);
      else if(entry.isFile()) items.push([path,digest(readFileSync(resolve(folder,path)))]);
      else throw new Error('Unsupported link '+path);
    }
  }
  walk('');
  return digest(JSON.stringify(items.sort()));
}
const inputHash=digest(JSON.stringify([treeHash(feature),criteriaSource,values.steps?read(values.steps):null,
  treeHash(scripts),read(resolve(scripts,'../skill.json')),process.version,process.platform]));
let prior;
if(values.resume) {
  prior=JSON.parse(read(checkpoint));
  if(existsSync(resolve(out,'verification.json')) || prior.inputHash!==inputHash ||
    prior.evidenceHash!==handoffDigest(out)) throw new Error('RESUME_MISMATCH: 输入或证据变化，请换新目录');
} else mkdirSync(out);
const scratch = mkdtempSync(resolve(tmpdir(), 'partner-handoff-'));
const project = resolve(out, 'project');
const root = resolve(project, 'src/feature');
const checks = {};
const result = {
  status: 'incomplete',
  checks,
  visualReview: 'not-run',
  businessAcceptance: 'not-run',
  scope: 'local engineering and browser checks only',
};
const save = (name, data) => writeFileSync(resolve(out, name), data);
function commitStage(stage) {
  const next=checkpoint+'.tmp';
  writeFileSync(next, JSON.stringify({stage,inputHash,evidenceHash:handoffDigest(out),checks},null,2));
  renameSync(next,checkpoint);
}
function run(name, command, args, cwd) {
  if(name!=='install' && prior?.checks[name]==='pass') {
    checks[name]='pass';
    console.log(name,'resumed');
    return true;
  }
  const child = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    timeout: 300000,
    maxBuffer: 16 * 1024 * 1024,
  });
  const log = [child.stdout, child.stderr, child.error?.message, child.signal]
    .filter(Boolean)
    .join('\n');
  save(name + '.log', log);
  checks[name] = child.status === 0 ? 'pass' : 'fail';
  commitStage(name);
  console.log(name, checks[name]);
  if (child.status !== 0) console.error(log.slice(0, 1600));
  return child.status === 0;
}
try {
  if(!prior) exportFeatureProject({ feature, out: project });
  checks.export = 'pass';
  save('COMPONENT-USAGE.md', locations(root));
  commitStage('export');
  run('rules', process.execPath, [resolve(scripts, 'check_vue.mjs'), root, '--types'], scratch);
  const { htmlPath } = prior?.checks.preview==='pass'
    ? {htmlPath:resolve(out,'preview/index.partner-vue3.html')}
    : await buildOfflinePreview({
      directory: root, out: resolve(scratch,'preview'), single:true,
    });
  if (prior?.checks.preview!=='pass') cpSync(resolve(scratch,'preview'),resolve(out,'preview'),{recursive:true});
  result.htmlSha256 = createHash('sha256').update(readFileSync(htmlPath)).digest('hex');
  checks.preview='pass';
  commitStage('preview');
  const steps = values.steps ? read(values.steps) : '[]';
  save('steps.json', steps);
  const parsed = JSON.parse(steps);
  const actions = Array.isArray(parsed) ? parsed : parsed.steps;
  readSteps(actions);
  const issues = storyGate(root, actions);
  const gaps = [];
  const pending = JSON.parse(read(resolve(root,'delivery.json'))).componentGaps ?? [];
  if (pending.length) {
    result.componentGaps = pending;
    checks.publicUi = 'incomplete';
  }
  const plan = acceptance(root, actions, gaps, false);
  const matrix = { plan, widths: {}, stepsSha256:digest(steps) };
  if (gaps.length) { result.requirementIssues=gaps; checks.requirements='fail'; }
  if (values.criteria) {
    save('criteria.json', criteriaSource);
    matrix.sha256 = createHash('sha256').update(criteriaSource).digest('hex');
  }

  if (issues) {
    result.storyIssues = issues;
    checks.story = issues.length ? 'fail' : 'pass';
    if (issues.length) console.error(issues.join('\n'));
  }
  commitStage('plan');
  const interactive =
    actions.some((s) => ['click', 'fill', 'press'].includes(s.action)) &&
    actions.some((s) => /^(expect|waitText)/.test(s.action));
  for (const primary of [1440, 1280]) {
    const stage = resolve(scratch,'browser-'+primary);
    mkdirSync(stage);
    const reused=prior?.checks['browser-'+primary]==='pass';
    const report = prior?.checks['browser-'+primary]==='pass'
      ? JSON.parse(read(resolve(out, 'browser-'+primary+'.json')))
      : await verifyPreviewHtml({
      html: resolve(out,'preview/index.partner-vue3.html'),
      primary,
      storyLayout: issues ? stage : undefined,
      evidenceDir:stage,
      steps: actions,
      out: resolve(stage, 'browser-' + primary + '.json'),
    });
    if(!reused) {
      report.reportPath=resolve(out,'browser-'+primary+'.json');
      cpSync(stage,out,{recursive:true});
      save('browser-'+primary+'.json',JSON.stringify(report,null,2));
    }
    if (issues) {
      const problems = report.viewports[0]?.layoutIssues;
      checks['layout-' + primary] = problems?.length === 0 ? 'pass' : 'fail';
      issues.push(...(problems ?? ['未能检查布局']));
    }
    const problems = visualIssues(report,out,primary);
    checks['visual-scan-'+primary]=problems.length?'fail':'pass';
    if (problems.length) (result.visualIssues ??= {})[primary]=problems;
    matrix.widths[primary] = evaluateCriteria(plan, report);
    checks['browser-' + primary] = report.status;
    checks['interaction-' + primary] = interactive
      ? (report.viewports[0]?.interaction?.status ?? 'not-run')
      : 'not-run';
    commitStage('browser-'+primary);
  }
  if (plan.length) {
    const statuses = Object.values(matrix.widths)
      .flat()
      .map((row) => row.status);
    result.businessAcceptance = checks.acceptance = statuses.includes('fail')
      ? 'fail'
      : statuses.includes('not-run') || gaps.length || pending.length
        ? 'not-run'
        : 'pass';
    save('acceptance.json', JSON.stringify(matrix, null, 2) + '\n');
  }
  commitStage('acceptance');
  // Keep the distributed source free of install artefacts, build caches and test mutations.
  const work = resolve(scratch, 'project');
  cpSync(project, work, { recursive: true });
  const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  if (run('install', pnpm, installArgs(), work)) {
    cpSync(resolve(work, 'pnpm-lock.yaml'), resolve(project, 'pnpm-lock.yaml'));
    for (const [name, script] of Object.entries({
      typecheck: 'typecheck',
      lint: 'lint',
      format: 'format:check',
      unit: 'test:unit',
      build: 'build',
    }))
      run(name, pnpm, ['run', script], work);
  }
  result.handoffSha256=handoffDigest(out);
  result.auditIssues=auditDelivery(out,result);
  checks.audit=result.auditIssues.length?'fail':'pass';
  if (Object.values(checks).every((value) => value === 'pass')) result.status = 'pass';
} catch (error) {
  result.error = error.message;
  console.error(error.message);
} finally {
  save('verification.json', JSON.stringify(result, null, 2) + '\n');
  save(
    'README.md',
    '# Vue 3 交付检查\n\n工程和交互检查结果为 ' +
      result.status +
      '，业务条件核验为 ' +
      result.businessAcceptance +
      '。详见 verification.json 和各项日志。视觉评审另记。\n\n离线打开 preview/index.partner-vue3.html。工程见 project，调用行号见 COMPONENT-USAGE.md。\n\n在本目录使用同版 Skill 重建到新预览目录。\n\n`node <Skill>/scripts/preview_sfc.mjs --dir project/src/feature --out preview-rebuilt --single --check --types`\n',
  );
  rmSync(scratch, { recursive: true, force: true });
  console.log('HANDOFF:', result.status, out);
  if (result.status !== 'pass') process.exitCode = 1;
}
