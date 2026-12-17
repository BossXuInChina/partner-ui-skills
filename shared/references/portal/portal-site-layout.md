# 官网页面壳 · `PortalSiteLayout`

来源包 `huawei-partner-portal-ui@0.4.2`，声明文件 `package/dist-lib/portal/PortalSiteLayout.vue.d.ts`。

`import { PortalSiteLayout } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `tabs` | `{ value: string; label: string; href?: string; }[]` | 是 | 未在公开类型中声明 |
| `compactMode` | `"auto" \| "mobile" \| "desktop"` | 否 | string |
| `scrollKey` | `string` | 否 | string |
| `activeTab` | `string` | 否 | string |
| `userState` | `"authenticated" \| "guest"` | 否 | string |
| `userMenuItems` | `Record<string, unknown>[]` | 否 | () => never[] |
| `sites` | `Record<string, unknown>[]` | 否 | () => never[] |
| `languages` | `Record<string, unknown>[]` | 否 | () => never[] |
| `actions` | `Record<string, unknown>[]` | 否 | undefined |
| `workbenchHref` | `string` | 否 | string |
| `footerColumns` | `PortalSiteFooterColumn[]` | 否 | () => never[] |
| `footerApps` | `PortalSiteFooterApp[]` | 否 | () => never[] |

## 事件

- `search` · `() => any`
- `select-user-action` · `(value: string) => any`
- `navigate` · `(entry: unknown) => any`
- `select-language` · `(value: string) => any`
- `footer-action` · `(label: string) => any`
- `login` · `() => any`
- `register` · `() => any`

## 插槽

- `default` · `(props: typeof __VLS_21) => any`

[Portal 页面规则](../portal.md)
