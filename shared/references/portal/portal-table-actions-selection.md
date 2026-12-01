# 表格操作与跨页选择 Block · `PortalTableActionsSelection`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTableActionsSelection } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTableActionsSelection`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-table-actions-selection.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `caption` | `string` | 否 | 未在公开类型中声明 |
| `columns` | `unknown[]` | 是 | 未在公开类型中声明 |
| `rows` | `unknown[]` | 是 | 未在公开类型中声明 |
| `selectedIds` | `unknown[]` | 是 | 未在公开类型中声明 |
| `rowKey` | `string \| ((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `sort` | `Record<string, unknown> \| null` | 否 | 未在公开类型中声明 |
| `page` | `number` | 否 | 未在公开类型中声明 |
| `pageSize` | `number` | 否 | 未在公开类型中声明 |
| `total` | `number \| null` | 否 | 未在公开类型中声明 |
| `selectionFixed` | `boolean` | 否 | 未在公开类型中声明 |
| `actionsFixed` | `boolean` | 否 | 未在公开类型中声明 |
| `rowActions` | `unknown[] \| ((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `onUpdate:selectedIds` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelectionChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:sort` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSortChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onColumnFilter` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:page` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPageChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:pageSize` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPageSizeChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRowAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:selectedIds` · `(event: "update:selectedIds", ...args: unknown[]): void;`
- `selection-change` · `(event: "selection-change", ...args: unknown[]): void;`
- `update:sort` · `(event: "update:sort", ...args: unknown[]): void;`
- `sort-change` · `(event: "sort-change", ...args: unknown[]): void;`
- `column-filter` · `(event: "column-filter", ...args: unknown[]): void;`
- `update:page` · `(event: "update:page", ...args: unknown[]): void;`
- `page-change` · `(event: "page-change", ...args: unknown[]): void;`
- `update:pageSize` · `(event: "update:pageSize", ...args: unknown[]): void;`
- `page-size-change` · `(event: "page-size-change", ...args: unknown[]): void;`
- `row-action` · `(event: "row-action", ...args: unknown[]): void;`

## 插槽

- `toolbar-leading` · `(scope: Record<string, unknown>) => VNode[]`
- `toolbar-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `row-actions` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
