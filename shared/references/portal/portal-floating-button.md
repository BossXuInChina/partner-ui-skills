# 悬浮按钮 FloatingButton · `PortalFloatingButton`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalFloatingButton } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchFloatingButton`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-floating-button.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `variant` | `"single" \| "group"` | 否 | 未在公开类型中声明 |
| `items` | `unknown[]` | 否 | 未在公开类型中声明 |
| `expanded` | `boolean` | 否 | 未在公开类型中声明 |
| `ratings` | `Record<string, unknown>` | 否 | 未在公开类型中声明 |
| `defaultVisibleCount` | `number` | 否 | 未在公开类型中声明 |
| `showBackToTop` | `boolean` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:expanded` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onBackToTop` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRatingChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:ratings` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:expanded` · `(event: "update:expanded", ...args: unknown[]): void;`
- `action` · `(event: "action", ...args: unknown[]): void;`
- `back-to-top` · `(event: "back-to-top", ...args: unknown[]): void;`
- `rating-change` · `(event: "rating-change", ...args: unknown[]): void;`
- `update:ratings` · `(event: "update:ratings", ...args: unknown[]): void;`

## 插槽

- `icon` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
