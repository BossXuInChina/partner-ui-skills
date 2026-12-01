# 滑动条 Slider · `PortalSlider`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalSlider } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchSlider`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-slider.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `number \| unknown[]` | 否 | 未在公开类型中声明 |
| `min` | `number` | 否 | 未在公开类型中声明 |
| `max` | `number` | 否 | 未在公开类型中声明 |
| `step` | `number` | 否 | 未在公开类型中声明 |
| `type` | `"continuous" \| "discrete"` | 否 | 未在公开类型中声明 |
| `range` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `name` | `string` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `ariaDescribedby` | `string` | 否 | 未在公开类型中声明 |
| `invalid` | `boolean` | 否 | 未在公开类型中声明 |
| `showValue` | `boolean` | 否 | 未在公开类型中声明 |
| `showTicks` | `boolean` | 否 | 未在公开类型中声明 |
| `showTickLabels` | `boolean` | 否 | 未在公开类型中声明 |
| `tickLabelMode` | `"all" \| "endpoints"` | 否 | 未在公开类型中声明 |
| `showInput` | `boolean` | 否 | 未在公开类型中声明 |
| `wideInput` | `boolean` | 否 | 未在公开类型中声明 |
| `unit` | `string` | 否 | 未在公开类型中声明 |
| `tickLabels` | `unknown[] \| Record<string, unknown>` | 否 | 未在公开类型中声明 |
| `showTooltip` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
