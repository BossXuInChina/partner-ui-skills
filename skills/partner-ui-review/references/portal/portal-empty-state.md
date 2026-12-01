# 空状态 EmptyState · `PortalEmptyState`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalEmptyState } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchEmptyState`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-empty-state.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `type` | `"no-data" \| "no-results" \| "network-error" \| "load-failed" \| "forbidden" \| "removed" \| "expired" \| "coming-soon"` | 否 | 未在公开类型中声明 |
| `level` | `"local" \| "card" \| "page"` | 否 | 未在公开类型中声明 |
| `size` | `"auto" \| "small" \| "default" \| "large"` | 否 | 未在公开类型中声明 |
| `locale` | `"zh-CN" \| "en-US"` | 否 | 未在公开类型中声明 |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `description` | `string` | 否 | 未在公开类型中声明 |
| `primaryText` | `string` | 否 | 未在公开类型中声明 |
| `secondaryText` | `string` | 否 | 未在公开类型中声明 |
| `retry` | `boolean` | 否 | 未在公开类型中声明 |
| `busy` | `boolean` | 否 | 未在公开类型中声明 |
| `live` | `"off" \| "polite"` | 否 | 未在公开类型中声明 |
| `onRetry` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPrimary` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSecondary` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `retry` · `(event: "retry", ...args: unknown[]): void;`
- `primary` · `(event: "primary", ...args: unknown[]): void;`
- `secondary` · `(event: "secondary", ...args: unknown[]): void;`

## 插槽

- `illustration` · `(scope: Record<string, unknown>) => VNode[]`
- `title` · `(scope: Record<string, unknown>) => VNode[]`
- `description` · `(scope: Record<string, unknown>) => VNode[]`
- `actions` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
