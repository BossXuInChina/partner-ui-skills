# 按钮 Button · `PortalButton`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalButton } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchButton`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-button.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `appearance` | `"primary" \| "secondary" \| "text" \| "icon"` | 否 | 未在公开类型中声明 |
| `variant` | `"default" \| "dashed"` | 否 | 未在公开类型中声明 |
| `size` | `string` | 否 | 未在公开类型中声明 |
| `textLayout` | `"inline" \| "container"` | 否 | 未在公开类型中声明 |
| `iconLayout` | `"inline" \| "container"` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `intent` | `"action" \| "drilldown"` | 否 | 未在公开类型中声明 |
| `drilldown` | `"more" \| "expand" \| "collapse"` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `previewState` | `string` | 否 | 未在公开类型中声明 |
| `onClick` | `(event: MouseEvent) => unknown` | 否 | 未在公开类型中声明 |

## 插槽

- `icon` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
