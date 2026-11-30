# 侧边导航 Side Navigation · `PortalSideNavigation`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalSideNavigation } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchSideNavigation`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-side-navigation.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `topToggle` | `boolean` | 否 | 未在公开类型中声明 |
| `width` | `string` | 否 | 未在公开类型中声明 |
| `panelMode` | `"flyout" \| "popup" \| "columns"` | 否 | 未在公开类型中声明 |
| `panelDensity` | `"small" \| "default" \| "large"` | 否 | 未在公开类型中声明 |
| `showFlyoutIcons` | `boolean` | 否 | 未在公开类型中声明 |
| `showDivider` | `boolean` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `items` | `unknown[]` | 否 | 未在公开类型中声明 |
| `collapsed` | `boolean` | 否 | 未在公开类型中声明 |
| `activeItem` | `string` | 否 | 未在公开类型中声明 |
| `expandedItems` | `unknown[]` | 否 | 未在公开类型中声明 |
| `panelItemId` | `string` | 否 | 未在公开类型中声明 |
| `panelExpandAll` | `boolean` | 否 | 未在公开类型中声明 |
| `collapsible` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:collapsed` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:activeItem` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:expandedItems` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:panelItemId` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelect` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:collapsed` · `(event: "update:collapsed", ...args: unknown[]): void;`
- `update:activeItem` · `(event: "update:activeItem", ...args: unknown[]): void;`
- `update:expandedItems` · `(event: "update:expandedItems", ...args: unknown[]): void;`
- `update:panelItemId` · `(event: "update:panelItemId", ...args: unknown[]): void;`
- `select` · `(event: "select", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
