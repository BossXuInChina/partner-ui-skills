import {realpathSync,readdirSync,readFileSync,existsSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {businessPlan,evaluateCriteria,requiredFlow} from './acceptance.mjs';
import {readSteps} from './preview_verify.mjs';

import { publicUiFindings } from './check_vue.mjs';

export const digest = bytes=>createHash('sha256').update(bytes).digest('hex');

// Include only delivered inputs and evidence. Installed modules and local build
// output are not part of the handoff. Hash relative names for portable copies.
export function handoffDigest(folder) {
  const entries = [];
  function visit(dir) {
    for (const entry of readdirSync(resolve(folder,dir),{withFileTypes:true})) {
      const name = dir ? dir+'/'+entry.name : entry.name;
      if (!dir && !['project','preview'].includes(name) &&
          !/^(?:COMPONENT-USAGE\.md|(?:browser-\d+|acceptance|criteria|steps)\.json|(?:initial|step)-[\d-]+\.png|(?:rules|install|typecheck|lint|format|unit|build)\.log)$/.test(name)) continue;
      if (['project/node_modules','project/dist','project/coverage','project/.git'].includes(name) || entry.name==='.DS_Store') continue;
      if (entry.isDirectory()) visit(name);
      else if (entry.isFile()) entries.push(name);
      else throw new Error('交付包应包含真实文件 '+name);
    }
  }
  visit('');
  return digest(JSON.stringify(entries.sort().map(name=>[name,digest(readFileSync(resolve(folder,name)))])));
}

export function visualIssues(report, folder, width) {
  const q=report.viewports?.[0]?.quality;
  if(!q) return ['缺少页面检查结果'];
  const issues=[...q.issues];
  if (!q.reduced && q.motion?.some(event=>!event.animated))
    issues.push(width+' 抽屉过渡未通过');
  const seen=new Set();
  for(const item of q.captures) {
    if(!/^step-\d+-\d+\.png$/.test(item.file)) {issues.push('截图路径异常');continue}
    const hash=digest(readFileSync(resolve(folder,item.file)));
    if(seen.has(hash)) issues.push('关键状态截图重复 '+item.file);
    seen.add(hash);
  }
  if (!q.captures.length) issues.push(width+' 缺少关键状态截图，给操作或断言加 capture:true');
  return issues;
}

// Verify saved evidence independently, without executing a delivered project.
export function auditDelivery(folder, summary) {
  const issues=[];
  const path = name=>resolve(folder,name);
  const json = name=>JSON.parse(readFileSync(path(name),'utf8'));
  for (const name of [...(summary ? [] : ['verification.json']),
    'project/src/main.ts','project/src/drawer-motion.css',
    'rules.log','install.log','typecheck.log','lint.log','format.log','unit.log','build.log',
    'project/package.json','project/pnpm-lock.yaml','project/src/feature/delivery.json',
    'COMPONENT-USAGE.md','preview/index.partner-vue3.html','steps.json','criteria.json','acceptance.json',
    'initial-1440.png','initial-1280.png','browser-1440.json','browser-1280.json']) {
    if(!existsSync(path(name)) || !statSync(path(name)).isFile() || !statSync(path(name)).size) issues.push('缺少 '+name);
  }
  if(issues.length) return issues;
  for (const f of publicUiFindings(path('project/src/feature')))
    issues.push(f.file + ':' + f.line + ' ' + f.message);
  const result = summary ?? json('verification.json');
  if (result.handoffSha256!==handoffDigest(folder)) issues.push('交付工程或验证证据已变化，需重新生成');
  if (!readFileSync(path('project/src/main.ts'),'utf8').includes("import './drawer-motion.css';") ||
      !readFileSync(path('project/src/drawer-motion.css')).equals(readFileSync(new URL('./preview/drawer-motion.css',import.meta.url))))
    issues.push('抽屉动效入口或样式与交付模板不一致');
  if (result.requirementIssues?.length || result.storyIssues?.length) issues.push('结构或业务条件未通过');
  if(Object.values(result.checks ?? {}).some(v=>v!=='pass')) issues.push('存在失败或未执行的检查');
  if(!summary && result.status!=='pass') issues.push('首交未通过');
  for(const key of ['export','rules','install','typecheck','lint','format','unit','build','acceptance']) {
    if(result.checks?.[key]!=='pass') issues.push(key+' 未通过');
  }
  if(result.htmlSha256!==digest(readFileSync(path('preview/index.partner-vue3.html')))) issues.push('HTML 内容已变化');
  const steps=readSteps(json('steps.json')), matrix=json('acceptance.json');
  if(matrix.sha256!==digest(readFileSync(path('criteria.json'))) || matrix.stepsSha256!==digest(readFileSync(path('steps.json')))) issues.push('需求或步骤已变化');
  requiredFlow(json('criteria.json'),json('project/src/feature/delivery.json').acceptanceFlow);
  const plan=businessPlan(json('criteria.json'),steps,existsSync(path('project/src/feature/pages/workbench-multipage/storyStorage.ts')));
  for(const width of [1440,1280]) {
    const report=json('browser-'+width+'.json'), primary=report.viewports?.[0];
    if(report.status!=='pass'||primary?.width!==width||primary?.interaction?.status!=='pass'||
      primary.interaction.executed!==steps.length || report.steps.length!==steps.length ||
      steps.some((s,i)=>report.steps[i].action!==s.action || report.steps[i].status!=='pass')) issues.push(width+' 交互不完整');
    const rows=evaluateCriteria(plan,report);
    if(rows.some(r=>r.status!=='pass')||JSON.stringify(rows)!==JSON.stringify(matrix.widths[width])) issues.push(width+' 业务证据不一致');
    issues.push(...visualIssues(report,folder,width));
  }
  return issues;
}
if(process.argv[1] && existsSync(process.argv[1]) && import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href) {
  let issues;
  try { issues=auditDelivery(process.argv[2] ?? '.'); }
  catch (error) { issues=['交付证据无法读取或复核 '+error.message]; }
  console.log(JSON.stringify({audit:issues.length?'incomplete':'pass',issues},null,2));
  if(issues.length)process.exitCode=1;
}
