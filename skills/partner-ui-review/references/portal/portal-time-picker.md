# 时间选择 TimePicker · `PortalTimePicker`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTimePicker } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTimePicker`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-time-picker.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `string \| unknown[]` | 否 | 未在公开类型中声明 |
| `range` | `boolean` | 否 | 未在公开类型中声明 |
| `use12Hours` | `boolean` | 否 | 未在公开类型中声明 |
| `showSeconds` | `boolean` | 否 | 未在公开类型中声明 |
| `showNow` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `name` | `string` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `ariaDescribedby` | `string` | 否 | 未在公开类型中声明 |
| `invalid` | `boolean` | 否 | 未在公开类型中声明 |
| `placeholder` | `string` | 否 | 未在公开类型中声明 |
| `previewState` | `string` | 否 | 未在公开类型中声明 |
| `defaultOpen` | `boolean` | 否 | 未在公开类型中声明 |
| `teleportPanel` | `boolean` | 否 | 未在公开类型中声明 |
| `inline` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onCancel` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`
- `cancel` · `(event: "cancel", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
