# 搜索横幅 · `PortalSearchBanner`

来源包 `huawei-partner-portal-ui@0.4.0`，声明文件 `package/dist-lib/portal/PortalSearchBanner.vue.d.ts`。

`import { PortalSearchBanner } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `highlight` | `string` | 否 | string |
| `placeholder` | `string` | 否 | string |
| `keywords` | `string[]` | 否 | () => never[] |
| `keywordsLabel` | `string` | 否 | string |
| `image` | `string` | 否 | string |
| `illustration` | `string` | 否 | string |
| `entries` | `PortalSearchEntry[]` | 否 | () => never[] |
| `modelValue` | `string` | 否 | string |

## 事件

- `select` · `(label: string) => any`
- `search` · `(value: string) => any`
- `update:modelValue` · `(value: string) => any`

[Portal 页面规则](../portal.md)
