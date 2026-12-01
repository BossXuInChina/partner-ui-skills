# PortalDataToolbar · `PortalDataToolbar`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalDataToolbar } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchDataToolbar`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `variant` | `"title" \| "compact" \| "complex"` | 否 | 未在公开类型中声明 |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `viewMode` | `"table" \| "list" \| "card"` | 否 | 未在公开类型中声明 |
| `filterTags` | `unknown[]` | 否 | 未在公开类型中声明 |
| `filterResultText` | `string` | 否 | 未在公开类型中声明 |
| `advancedFilterExpanded` | `boolean` | 否 | 未在公开类型中声明 |
| `refreshing` | `boolean` | 否 | 未在公开类型中声明 |
| `fullscreen` | `boolean` | 否 | 未在公开类型中声明 |
| `showAdvancedFilter` | `boolean` | 否 | 未在公开类型中声明 |
| `showViewSwitch` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:viewMode` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onViewChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:advancedFilterExpanded` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onFilterConfirm` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onFilterCancel` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onFilterRemove` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onFilterReset` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRefresh` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSettings` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onFullscreenChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:viewMode` · `(event: "update:viewMode", ...args: unknown[]): void;`
- `view-change` · `(event: "view-change", ...args: unknown[]): void;`
- `update:advancedFilterExpanded` · `(event: "update:advancedFilterExpanded", ...args: unknown[]): void;`
- `filter-confirm` · `(event: "filter-confirm", ...args: unknown[]): void;`
- `filter-cancel` · `(event: "filter-cancel", ...args: unknown[]): void;`
- `filter-remove` · `(event: "filter-remove", ...args: unknown[]): void;`
- `filter-reset` · `(event: "filter-reset", ...args: unknown[]): void;`
- `refresh` · `(event: "refresh", ...args: unknown[]): void;`
- `settings` · `(event: "settings", ...args: unknown[]): void;`
- `fullscreen-change` · `(event: "fullscreen-change", ...args: unknown[]): void;`

## 插槽

- `secondary-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `primary-action` · `(scope: Record<string, unknown>) => VNode[]`
- `additional-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `search` · `(scope: Record<string, unknown>) => VNode[]`
- `advanced-filter-form` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
