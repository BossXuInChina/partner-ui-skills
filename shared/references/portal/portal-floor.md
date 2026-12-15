# 官网楼层 · `PortalFloor`

来源包 `huawei-partner-portal-ui@0.4.0`，声明文件 `package/dist-lib/portal/PortalFloor.vue.d.ts`。

`import { PortalFloor } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 否 | string |
| `description` | `string` | 否 | string |
| `align` | `"start" \| "center"` | 否 | string |
| `display` | `未在公开类型中声明` | 否 | 未在公开类型中声明 |
| `compact` | `未在公开类型中声明` | 否 | 未在公开类型中声明 |
| `tone` | `"page" \| "floor" \| "transparent"` | 否 | string |
| `tabs` | `{ value: string; label: string; }[]` | 否 | () => never[] |
| `modelValue` | `string` | 否 | string |
| `moreLabel` | `string` | 否 | string |
| `moreHref` | `string` | 否 | string |

## 事件

- `update:modelValue` · `(value: string) => any`
- `more` · `(event: MouseEvent) => any`

## 插槽

- `title-prefix` · `(props: typeof __VLS_1) => any`
- `heading-extra` · `(props: typeof __VLS_3) => any`
- `default` · `(props: typeof __VLS_12) => any`
- `actions` · `(props: typeof __VLS_14) => any`

[Portal 页面规则](../portal.md)
