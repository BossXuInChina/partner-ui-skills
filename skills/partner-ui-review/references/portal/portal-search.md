# 搜索 Search · `PortalSearch`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalSearch } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchSearch`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-search.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `conditions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `fields` | `unknown[]` | 否 | 未在公开类型中声明 |
| `wrapConditions` | `boolean` | 否 | 未在公开类型中声明 |
| `helpText` | `string` | 否 | 未在公开类型中声明 |
| `modelValue` | `string` | 否 | 未在公开类型中声明 |
| `searchIconPosition` | `"left" \| "right"` | 否 | 未在公开类型中声明 |
| `variant` | `"outlined" \| "filled"` | 否 | 未在公开类型中声明 |
| `appearance` | `"standard" \| "global"` | 否 | 未在公开类型中声明 |
| `type` | `string` | 否 | 未在公开类型中声明 |
| `placeholder` | `string` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `prefixDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `suffixDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `showPrefixIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `showSuffixIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `previewState` | `string` | 否 | 未在公开类型中声明 |
| `filterValue` | `string` | 否 | 未在公开类型中声明 |
| `filterOptions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `prefixValue` | `string` | 否 | 未在公开类型中声明 |
| `suffixValue` | `string` | 否 | 未在公开类型中声明 |
| `prefixOptions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `suffixOptions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `showPanel` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:filterValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:prefixValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:suffixValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSearch` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onClear` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onFilterChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:conditions` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onConditionChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `update:filterValue` · `(event: "update:filterValue", ...args: unknown[]): void;`
- `update:prefixValue` · `(event: "update:prefixValue", ...args: unknown[]): void;`
- `update:suffixValue` · `(event: "update:suffixValue", ...args: unknown[]): void;`
- `search` · `(event: "search", ...args: unknown[]): void;`
- `clear` · `(event: "clear", ...args: unknown[]): void;`
- `filter-change` · `(event: "filter-change", ...args: unknown[]): void;`
- `update:conditions` · `(event: "update:conditions", ...args: unknown[]): void;`
- `condition-change` · `(event: "condition-change", ...args: unknown[]): void;`

## 插槽

- `prefix-icon` · `(scope: Record<string, unknown>) => VNode[]`
- `filter-icon` · `(scope: Record<string, unknown>) => VNode[]`
- `suffix-icon` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
