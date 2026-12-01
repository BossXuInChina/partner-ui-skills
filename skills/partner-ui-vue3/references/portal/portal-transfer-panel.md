# PortalTransferPanel · `PortalTransferPanel`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTransferPanel } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTransferPanel`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `items` | `unknown[]` | 是 | 未在公开类型中声明 |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `side` | `string` | 是 | 未在公开类型中声明 |
| `mode` | `string` | 是 | 未在公开类型中声明 |
| `checkedKeys` | `unknown[]` | 是 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `searchable` | `boolean` | 否 | 未在公开类型中声明 |
| `pagination` | `boolean` | 否 | 未在公开类型中声明 |
| `pageSize` | `number` | 否 | 未在公开类型中声明 |
| `defaultExpandedKeys` | `unknown[]` | 否 | 未在公开类型中声明 |
| `onCheck` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onMove` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSearch` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPageChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `check` · `(event: "check", ...args: unknown[]): void;`
- `move` · `(event: "move", ...args: unknown[]): void;`
- `search` · `(event: "search", ...args: unknown[]): void;`
- `page-change` · `(event: "page-change", ...args: unknown[]): void;`

## 插槽

- `item` · `(scope: Record<string, unknown>) => VNode[]`
- `empty` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
