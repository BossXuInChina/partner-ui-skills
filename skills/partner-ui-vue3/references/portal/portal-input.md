# 文本输入 Input · `PortalInput`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalInput } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchInput`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-input.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `string` | 否 | 未在公开类型中声明 |
| `type` | `string` | 否 | 未在公开类型中声明 |
| `size` | `"28" \| "32"` | 否 | 未在公开类型中声明 |
| `placeholder` | `string` | 否 | 未在公开类型中声明 |
| `resizable` | `boolean` | 否 | 未在公开类型中声明 |
| `required` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `name` | `string` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `state` | `string` | 否 | 未在公开类型中声明 |
| `maxLength` | `number` | 否 | 未在公开类型中声明 |
| `validate` | `(value: string) => string` | 否 | 未在公开类型中声明 |
| `prefixValue` | `string` | 否 | 未在公开类型中声明 |
| `prefixPlaceholder` | `string` | 否 | 未在公开类型中声明 |
| `prefixOptions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `prefixDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `showPrefixIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `suffixDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `showSuffixIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `unit` | `string` | 否 | 未在公开类型中声明 |
| `unitFilterLabel` | `string` | 否 | 未在公开类型中声明 |
| `unitOptions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `showTrailingIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: [value: string]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:unit` | `(...args: [value: string]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:prefixValue` | `(...args: [value: string]) => unknown` | 否 | 未在公开类型中声明 |
| `onValidation` | `(...args: [value: {valid: boolean; message: string}]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: [value: string]): void;`
- `update:unit` · `(event: "update:unit", ...args: [value: string]): void;`
- `update:prefixValue` · `(event: "update:prefixValue", ...args: [value: string]): void;`
- `validation` · `(event: "validation", ...args: [value: {valid: boolean; message: string}]): void;`

## 插槽

- `prefix-icon` · `(scope: Record<string, unknown>) => VNode[]`
- `trailing-icon` · `(scope: Record<string, unknown>) => VNode[]`
- `suffix-icon` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
