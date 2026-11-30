# 业务筛选 FilterChips Block · `PortalFilterChips`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalFilterChips } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchFilterChips`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-filter-chips.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `string` | 是 | 未在公开类型中声明 |
| `items` | `FilterChipItem[]` | 是 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: [value: string]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: [value: string]): void;`

[Portal 页面规则](../portal.md)
