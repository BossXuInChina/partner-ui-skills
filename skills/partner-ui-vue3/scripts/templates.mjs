#!/usr/bin/env node
import { existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FEATURE_TEMPLATES } from './new_feature.mjs';

const listId = 'workbench-list';
const listPhrases = ['协议管理', '协议列表', '续签列表', '管理列表', '查询列表', '列表筛选'];
const explicitList = /协议列表|续签列表|管理列表|查询列表|列表(?:追加|筛选)/u;
const anotherPage = /详情页|(?:创建|编辑)报备|报备(?:页|详情|表单)|分区编辑/u;
const tradeForm = /(?:创建|编辑)报备|报备(?:页|详情|表单)/u;
const workspace =
  /(?:ai|智能|助手).*(?:工作台|分栏|侧栏)|(?:工作台|分栏|侧栏).*(?:ai|智能|助手)|经营助手/u;
const agreementWorkspace = /协议(?:ai|助手|工作台)|续签(?:ai|助手|工作台)/u;
const metadata = {
  blank: {
    useWhen: '从空白工作台建立新的页面骨架。',
    assets: ['WorkbenchTopNav', 'WorkbenchButton'],
  },
  'workbench-list': {
    useWhen: '协议管理、续签、显式查询的管理列表，以及追加列或筛选项。',
    assets: ['WorkbenchTable', 'WorkbenchDraftListFilter'],
    files: ['ListContent.vue', 'ListFilter.vue', 'README.md'],
  },
  'workbench-detail': {
    useWhen: '协议详情、分区编辑、字段与附件查看。',
    assets: ['WorkbenchForm', 'WorkbenchTabs'],
  },
  'workbench-dashboard': {
    useWhen: '经营看板、数据概览、指标趋势和快捷入口。',
    assets: ['WorkbenchMetricCard', 'WorkspaceSmartCard'],
  },
  'ai-chat': {
    useWhen: '智能问数、独立 AI 对话与业务消息渲染。',
    assets: ['ChatPanel'],
  },
  'ai-assistant-workspace': {
    useWhen: '结合协议续签清单、洞察与 AgreementAssistantPanel 的分栏工作台。',
    assets: ['AssistantHostLayout', 'AgreementAssistantPanel', 'WorkbenchScrollbar'],
    files: ['README.md'],
  },
  'ai-workspace-chat': {
    useWhen: '非协议业务的分栏 AI 工作台，可按经营事项或选中记录发起分析。',
    assets: ['AssistantHostLayout', 'ChatPanel', 'WorkspaceSmartCard', 'WorkbenchScrollbar'],
    files: ['BusinessInsightRenderer.vue', 'README.md'],
  },
  'portal-role-learning': {
    useWhen: 'Portal 岗位学习概览、学习级别切换和课程详情。',
    assets: ['PortalHeader', 'PortalHeroFloor', 'PortalFooter'],
    files: ['README.md'],
  },
  'workbench-multipage': {
    useWhen: '多页联动原型与故事线演示（Hash 路由切换、跨页共享状态、抽屉详情与指标页）。',
    assets: ['WorkbenchTopNav', 'WorkbenchTable', 'WorkbenchDrawer', 'WorkbenchMetricCard'],
    files: ['store.ts', 'README.md'],
  },
};

function scoreTemplate(id, text, businessText) {
  if (text === id) return 1000;
  if (id === 'portal-role-learning' && businessText.includes('岗位学习')) return 120;
  if (id === 'workbench-multipage' && /多页|多屏|故事线|多路由|串联原型|multipage/u.test(businessText)) return 115;
  if (tradeForm.test(businessText)) return 0;
  const listAt = businessText.search(explicitList);
  const otherPageAt = businessText.search(anotherPage);
  const targetsAnotherPage = otherPageAt !== -1 && (listAt === -1 || otherPageAt < listAt);
  const isWorkspace = workspace.test(businessText) || agreementWorkspace.test(businessText);
  const nonAgreement = /非协议|不涉及协议|经营助手/u.test(businessText);
  const isAgreement = !nonAgreement && /协议|续签/u.test(businessText);
  switch (id) {
    case 'blank':
      return /空白(?:页|模板|骨架|工作台)|blank/u.test(businessText) ? 70 : 0;
    case 'workbench-list': {
      const listExtension = ['列表', '最终客户', '筛选'].every((word) =>
        businessText.includes(word),
      );
      return !targetsAnotherPage &&
        !isWorkspace &&
        (['续签', '列表'].includes(businessText) ||
          listExtension ||
          listPhrases.some((phrase) => businessText.includes(phrase)))
        ? 90
        : 0;
    }
    case 'workbench-detail':
      return !isWorkspace &&
        !/^(?:只|仅)调整/u.test(businessText) &&
        (listAt === -1 || targetsAnotherPage) &&
        /详情页|协议详情|分区编辑/u.test(businessText)
        ? 90
        : 0;
    case 'workbench-dashboard':
      return /看板|仪表盘|数据概览|指标总览|经营概览|dashboard/u.test(businessText) ? 75 : 0;
    case 'ai-chat':
      return !isWorkspace &&
        /智能问数|ai(?:聊天|对话|问答)|聊天页|对话页|chatpanel/u.test(businessText)
        ? 90
        : 0;
    case 'ai-assistant-workspace':
      return isWorkspace && isAgreement ? 110 : 0;
    case 'ai-workspace-chat':
      return isWorkspace && !isAgreement ? 110 : 0;
    default:
      return 0;
  }
}

function templateResult(id) {
  const definition = FEATURE_TEMPLATES[id];
  const { useWhen, assets, files = [] } = metadata[id];
  const list = id === listId;
  const name = list ? 'agreements' : id;
  const path = `pages/${id}`;
  return {
    id,
    useWhen,
    ...(list ? { avoidWhen: '详情、分区编辑或交易报备。' } : {}),
    generate:
      id === 'portal-role-learning'
        ? 'node scripts/new_feature.mjs portal-learning-demo --template portal-role-learning --standalone --out "<新目录>"'
        : `node scripts/new_feature.mjs ${name} --template ${id} --out "<消费工程绝对路径>/${name}"`,
    generateFrom:
      '在 Skill 根运行。替换 --out 的路径，父目录须已存在，目标目录须是新的。已有模块直接修改原模块。',
    ...(list || definition.hostShell
      ? {
          host: {
            standalone: 'createFeatureRoutes(api)',
            existingHost:
              'createFeatureRoutes(api, { shell: \'host\' }) 或 <Page :api="api" shell="host" />。导航、滚动和唯一页脚由宿主负责。',
          },
        }
      : {}),
    ...(list
      ? {
          extend: `已有列表直接修改现有模块。见 assets/templates/${id}/README.md，生成后同一说明在 ${path}/README.md。`,
          taskApi: [
            'node scripts/assets.mjs show --id wb-table --view task',
            'node scripts/assets.mjs show --id wb-draft-list-filter --view task',
          ],
        }
      : {}),
    businessApi: `${definition.api} · ${path}/api.ts`,
    requiredSkeleton: [...definition.skeletonRequired],
    editableFiles: ['Page.vue', 'usePage.ts', 'api.ts', ...files].map((file) => `${path}/${file}`),
    assetSigs: assets.map((asset) => `node scripts/assets.mjs show --id ${asset} --view full`),
  };
}

export function queryTemplates(query) {
  const text = query.normalize('NFKC').trim().toLowerCase();
  const businessText = text.replace(/[\s\p{P}]/gu, '');
  const items = Object.keys(FEATURE_TEMPLATES)
    .map((id) => ({ id, score: scoreTemplate(id, text, businessText) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ id }) => templateResult(id));
  return {
    total: items.length,
    items,
    ...(items.length
      ? {}
      : {
          hint: '可按页面用途或模板 ID 检索。局部控件使用 scripts/assets.mjs search。',
        }),
  };
}

function main(args) {
  if (!args.length || (args.length === 1 && ['--help', '-h'].includes(args[0]))) {
    process.stdout.write('node scripts/templates.mjs --query <页面需求或模板 ID>\n');
    return;
  }
  if (args.length !== 2 || args[0] !== '--query' || !args[1].trim() || args[1].startsWith('--'))
    throw new Error('TEMPLATE_QUERY: expected --query <页面需求或模板 ID>');
  process.stdout.write(JSON.stringify(queryTemplates(args[1]), null, 2) + '\n');
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
