# 官网楼层 · `PortalFloor`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/portal/PortalFloor.vue.d.ts`。

`import { PortalFloor } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 否 | string |
| `tone` | `"page" \| "floor"` | 否 | string |
| `tabs` | `{ value: string; label: string; }[]` | 否 | () => never[] |
| `modelValue` | `string` | 否 | string |
| `moreLabel` | `string` | 否 | string |
| `moreHref` | `string` | 否 | string |

## 事件

- `update:modelValue` · `(value: string) => any`

## 插槽

- `default` · `(props: typeof __VLS_8) => any`

[Portal 页面规则](../portal.md)
