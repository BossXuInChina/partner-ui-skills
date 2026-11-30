# 表格 Table · `PortalTable`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTable } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTable`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-table.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `caption` | `string` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `columns` | `TableColumn[]` | 是 | 未在公开类型中声明 |
| `rows` | `TableRow[]` | 否 | 未在公开类型中声明 |
| `rowKey` | `string \| ((row: TableRow) => TableRowKey)` | 是 | 未在公开类型中声明 |
| `rowGroup` | `TableRowGroup \| null` | 否 | 未在公开类型中声明 |
| `selectedRowKeys` | `TableRowKey[]` | 否 | 未在公开类型中声明 |
| `sort` | `TableSort` | 否 | 未在公开类型中声明 |
| `page` | `number` | 否 | 未在公开类型中声明 |
| `pageSize` | `number` | 否 | 未在公开类型中声明 |
| `pageSizeOptions` | `number[]` | 否 | 未在公开类型中声明 |
| `total` | `number \| null` | 否 | 未在公开类型中声明 |
| `loading` | `boolean` | 否 | 未在公开类型中声明 |
| `errorMessage` | `string` | 否 | 未在公开类型中声明 |
| `emptyKind` | `"initial" \| "filtered"` | 否 | 未在公开类型中声明 |
| `selectable` | `boolean` | 否 | 未在公开类型中声明 |
| `selectionFixed` | `boolean` | 否 | 未在公开类型中声明 |
| `actionsFixed` | `boolean` | 否 | 未在公开类型中声明 |
| `expandable` | `boolean` | 否 | 未在公开类型中声明 |
| `expandedRowKeys` | `TableRowKey[]` | 否 | 未在公开类型中声明 |
| `isRowExpandable` | `(row: TableRow) => boolean` | 否 | 未在公开类型中声明 |
| `isRowSelectable` | `(row: TableRow, index: number) => boolean` | 否 | 未在公开类型中声明 |
| `rowActions` | `TableAction[] \| ((row: TableRow) => TableAction[])` | 否 | 未在公开类型中声明 |
| `striped` | `boolean` | 否 | 未在公开类型中声明 |
| `resizable` | `boolean` | 否 | 未在公开类型中声明 |
| `columnWidths` | `TableColumnWidths` | 否 | 未在公开类型中声明 |
| `columnFilters` | `TableColumnFilters` | 否 | 未在公开类型中声明 |
| `onUpdate:selectedRowKeys` | `(...args: [value: TableRowKey[]]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelectionChange` | `(...args: [value: TableSelection]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:sort` | `(...args: [value: TableSort]) => unknown` | 否 | 未在公开类型中声明 |
| `onSortChange` | `(...args: [value: TableSort]) => unknown` | 否 | 未在公开类型中声明 |
| `onColumnFilter` | `(...args: [value: {key: string; column: TableColumn; source: 'header'}]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:columnFilters` | `(...args: [value: TableColumnFilters]) => unknown` | 否 | 未在公开类型中声明 |
| `onColumnFilterChange` | `(...args: [value: TableColumnFilterChange]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:page` | `(...args: [value: number]) => unknown` | 否 | 未在公开类型中声明 |
| `onPageChange` | `(...args: [value: number]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:pageSize` | `(...args: [value: number]) => unknown` | 否 | 未在公开类型中声明 |
| `onPageSizeChange` | `(...args: [value: number]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:expandedRowKeys` | `(...args: [value: TableRowKey[]]) => unknown` | 否 | 未在公开类型中声明 |
| `onExpandChange` | `(...args: [value: {row: TableRow; rowKey: TableRowKey; expanded: boolean}]) => unknown` | 否 | 未在公开类型中声明 |
| `onRowAction` | `(...args: [value: {row: TableRow; rowKey: TableRowKey; action: TableAction; source: string}]) => unknown` | 否 | 未在公开类型中声明 |
| `onRetry` | `(...args: []) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:columnWidths` | `(...args: [value: TableColumnWidths]) => unknown` | 否 | 未在公开类型中声明 |
| `onColumnWidthChange` | `(...args: [value: TableColumnWidthChange]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:selectedRowKeys` · `(event: "update:selectedRowKeys", ...args: [value: TableRowKey[]]): void;`
- `selection-change` · `(event: "selection-change", ...args: [value: TableSelection]): void;`
- `update:sort` · `(event: "update:sort", ...args: [value: TableSort]): void;`
- `sort-change` · `(event: "sort-change", ...args: [value: TableSort]): void;`
- `column-filter` · `(event: "column-filter", ...args: [value: {key: string; column: TableColumn; source: 'header'}]): void;`
- `update:columnFilters` · `(event: "update:columnFilters", ...args: [value: TableColumnFilters]): void;`
- `column-filter-change` · `(event: "column-filter-change", ...args: [value: TableColumnFilterChange]): void;`
- `update:page` · `(event: "update:page", ...args: [value: number]): void;`
- `page-change` · `(event: "page-change", ...args: [value: number]): void;`
- `update:pageSize` · `(event: "update:pageSize", ...args: [value: number]): void;`
- `page-size-change` · `(event: "page-size-change", ...args: [value: number]): void;`
- `update:expandedRowKeys` · `(event: "update:expandedRowKeys", ...args: [value: TableRowKey[]]): void;`
- `expand-change` · `(event: "expand-change", ...args: [value: {row: TableRow; rowKey: TableRowKey; expanded: boolean}]): void;`
- `row-action` · `(event: "row-action", ...args: [value: {row: TableRow; rowKey: TableRowKey; action: TableAction; source: string}]): void;`
- `retry` · `(event: "retry", ...args: []): void;`
- `update:columnWidths` · `(event: "update:columnWidths", ...args: [value: TableColumnWidths]): void;`
- `column-width-change` · `(event: "column-width-change", ...args: [value: TableColumnWidthChange]): void;`

## 插槽

- `toolbar-leading` · `(scope: Record<string, unknown>) => VNode[]`
- `toolbar-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `error` · `(scope: Record<string, unknown>) => VNode[]`
- `empty` · `(scope: Record<string, unknown>) => VNode[]`
- `row-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `expanded-content` · `(scope: Record<string, unknown>) => VNode[]`
- `expanded-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `batch-actions` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
