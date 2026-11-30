# 日期选择 DatePicker · `PortalDatePicker`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalDatePicker } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchDatePicker`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-date-picker.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `string \| unknown[]` | 否 | 未在公开类型中声明 |
| `type` | `"date" \| "month" \| "year" \| "datetime"` | 否 | 未在公开类型中声明 |
| `range` | `boolean` | 否 | 未在公开类型中声明 |
| `showTime` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `size` | `string` | 否 | 未在公开类型中声明 |
| `name` | `string` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `ariaDescribedby` | `string` | 否 | 未在公开类型中声明 |
| `invalid` | `boolean` | 否 | 未在公开类型中声明 |
| `placeholder` | `string` | 否 | 未在公开类型中声明 |
| `min` | `string` | 否 | 未在公开类型中声明 |
| `max` | `string` | 否 | 未在公开类型中声明 |
| `disabledDate` | `((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `shortcuts` | `boolean \| unknown[]` | 否 | 未在公开类型中声明 |
| `inline` | `boolean` | 否 | 未在公开类型中声明 |
| `defaultOpen` | `boolean` | 否 | 未在公开类型中声明 |
| `dateMarkers` | `Record<string, unknown> \| null` | 否 | 未在公开类型中声明 |
| `showEmptyMarkers` | `boolean` | 否 | 未在公开类型中声明 |
| `fluid` | `boolean` | 否 | 未在公开类型中声明 |
| `flatInline` | `boolean` | 否 | 未在公开类型中声明 |
| `showInput` | `boolean` | 否 | 未在公开类型中声明 |
| `previewState` | `string` | 否 | 未在公开类型中声明 |
| `today` | `unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onClear` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onOpenChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`
- `clear` · `(event: "clear", ...args: unknown[]): void;`
- `openChange` · `(event: "openChange", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
