# 图表 Chart · `PortalChart`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalChart } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchChart`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-chart.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `type` | `"bar" \| "line" \| "area" \| "bar-horizontal" \| "donut" \| "pie" \| "gauge" \| "radar"` | 否 | 未在公开类型中声明 |
| `appearance` | `"default" \| "analysis"` | 否 | 未在公开类型中声明 |
| `categories` | `unknown[]` | 否 | 未在公开类型中声明 |
| `series` | `unknown[]` | 否 | 未在公开类型中声明 |
| `height` | `number` | 否 | 未在公开类型中声明 |
| `unit` | `string` | 否 | 未在公开类型中声明 |
| `unitRight` | `string` | 否 | 未在公开类型中声明 |
| `max` | `number` | 否 | 未在公开类型中声明 |
| `maxRight` | `number` | 否 | 未在公开类型中声明 |
| `ticks` | `number` | 否 | 未在公开类型中声明 |
| `barWidth` | `number` | 否 | 未在公开类型中声明 |
| `showValues` | `boolean` | 否 | 未在公开类型中声明 |
| `legend` | `boolean` | 否 | 未在公开类型中声明 |
| `tooltip` | `boolean` | 否 | 未在公开类型中声明 |
| `formatter` | `((...args: never[]) => unknown) \| null` | 否 | 未在公开类型中声明 |
| `labelRotate` | `boolean` | 否 | 未在公开类型中声明 |
| `centerValue` | `string \| number` | 否 | 未在公开类型中声明 |
| `centerUnit` | `string` | 否 | 未在公开类型中声明 |
| `centerLabel` | `string` | 否 | 未在公开类型中声明 |
| `showPercent` | `boolean` | 否 | 未在公开类型中声明 |
| `thickness` | `number` | 否 | 未在公开类型中声明 |
| `value` | `number` | 否 | 未在公开类型中声明 |
| `min` | `number` | 否 | 未在公开类型中声明 |
| `color` | `string` | 否 | 未在公开类型中声明 |
| `segments` | `unknown[]` | 否 | 未在公开类型中声明 |
| `scaleLabels` | `unknown[]` | 否 | 未在公开类型中声明 |
| `gaugeMarker` | `boolean` | 否 | 未在公开类型中声明 |
| `status` | `string` | 否 | 未在公开类型中声明 |
| `indicators` | `unknown[]` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |

## 插槽

- `gauge-center` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
