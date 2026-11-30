# 复选框 Checkbox · `PortalCheckbox`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalCheckbox } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchCheckbox`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-checkbox.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | 否 | 未在公开类型中声明 |
| `indeterminate` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `hover` | `boolean` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `description` | `string` | 否 | 未在公开类型中声明 |
| `noWrap` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:indeterminate` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `update:indeterminate` · `(event: "update:indeterminate", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
