# 下拉菜单 Dropdown · `PortalDropdown`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalDropdown } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchDropdown`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-dropdown.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | 否 | 未在公开类型中声明 |
| `triggerType` | `"button" \| "text" \| "icon"` | 否 | 未在公开类型中声明 |
| `textIntent` | `"action" \| "drilldown"` | 否 | 未在公开类型中声明 |
| `textLayout` | `"container" \| "inline"` | 否 | 未在公开类型中声明 |
| `panelWidth` | `"auto" \| "min" \| "max"` | 否 | 未在公开类型中声明 |
| `items` | `unknown[]` | 是 | 未在公开类型中声明 |
| `radioValues` | `Record<string, unknown>` | 否 | 未在公开类型中声明 |
| `checkboxValues` | `unknown[]` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `open` | `boolean` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `onAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:radio` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:checked` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:open` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `action` · `(event: "action", ...args: unknown[]): void;`
- `update:radio` · `(event: "update:radio", ...args: unknown[]): void;`
- `update:checked` · `(event: "update:checked", ...args: unknown[]): void;`
- `update:open` · `(event: "update:open", ...args: unknown[]): void;`

## 插槽

- `trigger` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
