# 主视觉横幅 · `PortalHero`

来源包 `huawei-partner-portal-ui@0.4.2`，声明文件 `package/dist-lib/portal/PortalHero.vue.d.ts`。

`import { PortalHero } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `subtitle` | `string` | 否 | string |
| `variant` | `PortalHeroVariant` | 否 | string |
| `image` | `string` | 否 | string |
| `actionLabel` | `string` | 否 | string |
| `actionHref` | `string` | 否 | string |

## 事件

- `action` · `(event: MouseEvent) => any`

## 插槽

- `breadcrumb` · `(props: typeof __VLS_1) => any`
- `actions` · `(props: typeof __VLS_3) => any`
- `media` · `(props: typeof __VLS_13) => any`
- `default` · `(props: typeof __VLS_15) => any`

[Portal 页面规则](../portal.md)
