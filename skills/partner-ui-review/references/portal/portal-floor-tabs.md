# 楼层页签 · `PortalFloorTabs`

来源包 `huawei-partner-portal-ui@0.4.2`，声明文件 `package/dist-lib/portal/PortalFloorTabs.vue.d.ts`。

`import { PortalFloorTabs } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `items` | `{ value: string; label: string; disabled?: boolean; }[]` | 是 | 未在公开类型中声明 |
| `modelValue` | `string` | 是 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | string |
| `size` | `"small" \| "large"` | 否 | string |
| `align` | `"center" \| "start"` | 否 | string |

## 事件

- `update:modelValue` · `(value: string) => any`

[Portal 页面规则](../portal.md)
