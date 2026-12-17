# 整页配方 1：PWP伙伴工作台列表 + 详情抽屉 + AI 侧栏联动

面向 256KB+ 大上下文模型的一体化整页配方。涵盖宿主壳、显式查询筛选、表格分页、卡片化边界抽屉/弹窗与 AI 侧栏协同。

## 1. 标准组合架构

- **壳层**：`WorkbenchHostShell`（承载唯一 `WorkbenchTopNav` + `WorkbenchScrollbar` + 唯一 `WorkbenchFooter`）或 `AssistantHostLayout`（当右侧挂载 AI 侧栏时，业务主区、页头与页脚随侧栏收放同步适配）。
- **筛选区**：`WorkbenchDraftListFilter`（维护 `draft` 与 `applied` 两份状态，点击「查询」才提交，点击「重置」恢复初始条件并保留可取消性）。
- **列表区**：`WorkbenchTable`（支持完整分页与窄屏折行、`#cell-<key>` 动态具名插槽、排序与空态 `WorkbenchEmptyState`）。
- **详情与二次确认**：`WorkbenchDrawer`（右侧滑出承载表单/只读详情，保留用户草稿；提交失败不关闭抽屉也不丢草稿）+ `WorkbenchModal`（高风险动作确认）。
- **AI 侧栏**：`ChatPanel`（来自 `huawei-partner-ai-ui`），通过 `useChatSession` 保持会话与 `businessSnapshot` 静默业务上下文，收起使用 `v-show` 保留对话与流式请求。

## 2. 推荐依赖查询（一次拉全量契约）

```sh
node scripts/assets.mjs show --ids wb-top-nav,wb-draft-list-filter,wb-table,wb-drawer,wb-modal,wb-tag,wb-button,wb-footer,chat-panel,assistant-host-layout
```

## 3. 核心骨架参考

```vue
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  WorkbenchButton,
  WorkbenchCard,
  WorkbenchDrawer,
  WorkbenchEmptyState,
  WorkbenchModal,
  WorkbenchTable,
  WorkbenchTag,
} from '@workbench/ui-vue3';
import { AssistantHostLayout, ChatPanel } from 'huawei-partner-ai-ui';

interface PartnerRecord {
  id: string;
  name: string;
  region: string;
  amount: string;
  status: 'pending' | 'approved' | 'rejected';
}

const rows = ref<PartnerRecord[]>([
  { id: 'P-1001', name: '华东智联科技', region: '华东', amount: '¥ 1,280,000', status: 'pending' },
  { id: 'P-1002', name: '南华云网集成', region: '华南', amount: '¥ 860,000', status: 'approved' },
]);

const selected = ref<PartnerRecord | null>(null);
const drawerOpen = ref(false);
const confirmOpen = ref(false);
const aiOpen = ref(true);

const columns = [
  { key: 'id', title: '单号', width: '130px' },
  { key: 'name', title: '伙伴名称' },
  { key: 'region', title: '区域', width: '100px' },
  { key: 'amount', title: '金额', width: '140px' },
  { key: 'status', title: '状态', width: '100px' },
  { key: 'actions', title: '操作', width: '120px' },
];

function openDetail(row: PartnerRecord) {
  selected.value = row;
  drawerOpen.value = true;
}
</script>
```

## 4. 关键质量红线

1. 不覆盖 `.wb-*`、`.tr-*`、`.partner-ai *` 的内部字号、圆角、阴影或 padding。
2. 同一操作组最多 1 个 `type="primary"` 主按钮。
3. 所有业务数据与接口调用通过 `api.ts` 注入；离线演示必须声明使用本地 mock。
4. `WorkbenchTabs.size` 仅支持 `small | large`（默认 `small`），不存在 `medium`。
