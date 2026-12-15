# 推荐内容 · `PortalSpotlight`

来源包 `huawei-partner-portal-ui@0.4.0`，声明文件 `package/dist-lib/portal/PortalSpotlight.vue.d.ts`。

`import { PortalSpotlight } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `image` | `string` | 是 | 未在公开类型中声明 |
| `description` | `string` | 否 | string |
| `status` | `PortalStatus \| null` | 否 | null |
| `meta` | `PortalMetaItem[]` | 否 | () => never[] |
| `linkLabel` | `string` | 否 | string |
| `href` | `string` | 否 | string |
| `overlay` | `boolean` | 否 | boolean |

## 插槽

- `link-icon` · `(props: typeof __VLS_18) => any`

[Portal 页面规则](../portal.md)
