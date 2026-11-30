# 草稿筛选 Pattern · `PortalDraftListFilter`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalDraftListFilter } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchDraftListFilter`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-draft-list-filter.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `fieldCount` | `number` | 否 | 未在公开类型中声明 |
| `applyLabel` | `string` | 否 | 未在公开类型中声明 |
| `resetLabel` | `string` | 否 | 未在公开类型中声明 |
| `onApply` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onReset` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `apply` · `(event: "apply", ...args: unknown[]): void;`
- `reset` · `(event: "reset", ...args: unknown[]): void;`

## 插槽

- `default` · `(scope: Record<string, unknown>) => VNode[]`
- `actions` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
