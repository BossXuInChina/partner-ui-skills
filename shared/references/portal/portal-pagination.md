# 分页器 Pagination · `PortalPagination`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalPagination } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchPagination`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-pagination.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `variant` | `"default" \| "full" \| "simple"` | 否 | 未在公开类型中声明 |
| `total` | `number` | 是 | 未在公开类型中声明 |
| `modelValue` | `number` | 否 | 未在公开类型中声明 |
| `pageSize` | `number` | 否 | 未在公开类型中声明 |
| `pageSizeOptions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `middlePageCount` | `number` | 否 | 未在公开类型中声明 |
| `simpleMode` | `"click" \| "select" \| "input"` | 否 | 未在公开类型中声明 |
| `simpleEditable` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:pageSize` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPageSizeChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `update:pageSize` · `(event: "update:pageSize", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`
- `page-size-change` · `(event: "page-size-change", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
