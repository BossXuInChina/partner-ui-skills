# 气泡确认 Popconfirm · `PortalPopconfirm`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalPopconfirm } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchPopconfirm`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-popconfirm.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `placement` | `"top-start" \| "top" \| "top-end" \| "right-start" \| "right" \| "right-end" \| "bottom-start" \| "bottom" \| "bottom-end" \| "left-start" \| "left" \| "left-end"` | 否 | 未在公开类型中声明 |
| `open` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `type` | `"info" \| "warning" \| "danger" \| "critical" \| "error"` | 否 | 未在公开类型中声明 |
| `showIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `showCancel` | `boolean` | 否 | 未在公开类型中声明 |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `message` | `string` | 否 | 未在公开类型中声明 |
| `confirmText` | `string` | 否 | 未在公开类型中声明 |
| `cancelText` | `string` | 否 | 未在公开类型中声明 |
| `confirmDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `cancelDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `pending` | `boolean` | 否 | 未在公开类型中声明 |
| `beforeConfirm` | `((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `onUpdate:open` | `(...args: [value: boolean]) => unknown` | 否 | 未在公开类型中声明 |
| `onConfirm` | `(...args: []) => unknown` | 否 | 未在公开类型中声明 |
| `onCancel` | `(...args: []) => unknown` | 否 | 未在公开类型中声明 |
| `onConfirmError` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:open` · `(event: "update:open", ...args: [value: boolean]): void;`
- `confirm` · `(event: "confirm", ...args: []): void;`
- `cancel` · `(event: "cancel", ...args: []): void;`
- `confirm-error` · `(event: "confirm-error", ...args: unknown[]): void;`

## 插槽

- `trigger` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
