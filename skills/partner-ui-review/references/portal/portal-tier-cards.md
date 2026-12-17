# 等级卡片 · `PortalTierCards`

来源包 `huawei-partner-portal-ui@0.4.0`，声明文件 `package/dist-lib/portal/PortalTierCards.vue.d.ts`。

`import { PortalTierCards } from 'huawei-partner-portal-ui'`

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `items` | `PortalTierItem[]` | 是 | 未在公开类型中声明 |
| `actionLabel` | `string` | 否 | string |
| `currentId` | `string` | 否 | string |

## 事件

- `select` · `(id: string) => any`

## 插槽

- `emblem` · `(props: typeof __VLS_8) => any`
- `action` · `(props: typeof __VLS_11) => any`

[Portal 页面规则](../portal.md)
