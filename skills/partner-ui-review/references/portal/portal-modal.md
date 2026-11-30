# 对话框 Modal · `PortalModal`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalModal } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchModal`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-modal.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | 否 | 未在公开类型中声明 |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `ariaDescribedby` | `string` | 否 | 未在公开类型中声明 |
| `size` | `"s" \| "m" \| "l" \| "xl"` | 否 | 未在公开类型中声明 |
| `readonly` | `boolean` | 否 | 未在公开类型中声明 |
| `topNavigationHeight` | `string \| number` | 否 | 未在公开类型中声明 |
| `closeOnMask` | `boolean` | 否 | 未在公开类型中声明 |
| `closeOnEsc` | `boolean` | 否 | 未在公开类型中声明 |
| `actions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `beforeClose` | `((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `showGrid` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onClose` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `close` · `(event: "close", ...args: unknown[]): void;`
- `action` · `(event: "action", ...args: unknown[]): void;`

## 插槽

- `close-icon` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`
- `footer` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
