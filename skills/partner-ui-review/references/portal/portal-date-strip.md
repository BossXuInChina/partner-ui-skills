# 活动周历 · `PortalDateStrip`

来源包 `huawei-partner-portal-ui@0.4.2`，声明文件 `package/dist-lib/portal/PortalDateStrip.vue.d.ts`。

`import { PortalDateStrip } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `days` | `PortalDateStripDay[]` | 是 | 未在公开类型中声明 |
| `modelValue` | `string` | 否 | string |
| `unit` | `string` | 否 | string |
| `variant` | `"default" \| "schedule"` | 否 | string |
| `previousLabel` | `string` | 否 | string |
| `nextLabel` | `string` | 否 | string |

## 事件

- `update:modelValue` · `(value: string) => any`
- `prev` · `() => any`
- `next` · `() => any`

[Portal 页面规则](../portal.md)
