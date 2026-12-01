# 按钮单选组 Button Radio Group · `PortalButtonRadioGroup`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalButtonRadioGroup } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchButtonRadioGroup`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-button-radio-group.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | 是 | 未在公开类型中声明 |
| `items` | `unknown[]` | 是 | 未在公开类型中声明 |
| `size` | `"small" \| "large"` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `fill` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`

## 插槽

- `item` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
