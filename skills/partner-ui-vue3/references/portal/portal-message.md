# 全局提示 Message · `PortalMessage`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalMessage } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchMessage`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-message.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | 否 | 未在公开类型中声明 |
| `type` | `"info" \| "success" \| "warning" \| "danger" \| "critical" \| "error" \| "loading"` | 否 | 未在公开类型中声明 |
| `message` | `string` | 是 | 未在公开类型中声明 |
| `messageKey` | `string \| number` | 否 | 未在公开类型中声明 |
| `linkLabel` | `string` | 否 | 未在公开类型中声明 |
| `linkHref` | `string` | 否 | 未在公开类型中声明 |
| `checkboxLabel` | `string` | 否 | 未在公开类型中声明 |
| `checkboxChecked` | `boolean` | 否 | 未在公开类型中声明 |
| `showIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `showClose` | `boolean` | 否 | 未在公开类型中声明 |
| `placement` | `"global" \| "dialog"` | 否 | 未在公开类型中声明 |
| `autoClose` | `number` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:checkboxChecked` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onClose` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onLink` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `update:checkboxChecked` · `(event: "update:checkboxChecked", ...args: unknown[]): void;`
- `close` · `(event: "close", ...args: unknown[]): void;`
- `link` · `(event: "link", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
