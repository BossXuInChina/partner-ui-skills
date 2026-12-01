# 快捷应用卡片 Block · `PortalQuickAppCard`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalQuickAppCard } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchQuickAppCard`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-quick-app-card.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `variant` | `"display-white"` | 否 | 未在公开类型中声明 |
| `size` | `"s" \| "m" \| "l" \| "xl" \| "xxl" \| "xxxl"` | 否 | 未在公开类型中声明 |
| `href` | `string` | 否 | 未在公开类型中声明 |
| `target` | `string` | 否 | 未在公开类型中声明 |
| `rel` | `string` | 否 | 未在公开类型中声明 |
| `headerActions` | `CardAction[]` | 否 | 未在公开类型中声明 |
| `footer` | `CardFooter \| null` | 否 | 未在公开类型中声明 |
| `actions` | `CardAction[]` | 否 | 未在公开类型中声明 |
| `layout` | `"row" \| "multi" \| "column"` | 否 | 未在公开类型中声明 |
| `items` | `QuickAppItem[]` | 否 | 未在公开类型中声明 |
| `onAction` | `(...args: [payload: CardActionEvent]) => unknown` | 否 | 未在公开类型中声明 |
| `onActivate` | `(...args: [payload: QuickAppActivateEvent]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `action` · `(event: "action", ...args: [payload: CardActionEvent]): void;`
- `activate` · `(event: "activate", ...args: [payload: QuickAppActivateEvent]): void;`

## 插槽

- `header` · `(scope: Record<string, unknown>) => VNode[]`
- `header-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `footer` · `(scope: Record<string, unknown>) => VNode[]`
- `actions` · `(scope: Record<string, unknown>) => VNode[]`
- `item` · `(scope: {item:QuickAppItem;index:number}) => VNode[]`
- `empty` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
