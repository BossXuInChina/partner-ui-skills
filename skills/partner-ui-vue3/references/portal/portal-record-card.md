# 业务记录卡片 RecordCard · `PortalRecordCard`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalRecordCard } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchRecordCard`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-record-card.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `href` | `string` | 否 | 未在公开类型中声明 |
| `status` | `string` | 否 | 未在公开类型中声明 |
| `tone` | `string` | 否 | 未在公开类型中声明 |
| `tags` | `unknown[]` | 否 | 未在公开类型中声明 |
| `selectable` | `boolean` | 否 | 未在公开类型中声明 |
| `selectDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `selected` | `boolean` | 否 | 未在公开类型中声明 |
| `selectLabel` | `string` | 否 | 未在公开类型中声明 |
| `favorite` | `boolean` | 否 | 未在公开类型中声明 |
| `starred` | `boolean` | 否 | 未在公开类型中声明 |
| `openOnTitle` | `boolean` | 否 | 未在公开类型中声明 |
| `deletable` | `boolean` | 否 | 未在公开类型中声明 |
| `actions` | `unknown[]` | 否 | 未在公开类型中声明 |
| `onSelect` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onFavorite` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onOpen` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onDelete` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `select` · `(event: "select", ...args: unknown[]): void;`
- `favorite` · `(event: "favorite", ...args: unknown[]): void;`
- `open` · `(event: "open", ...args: unknown[]): void;`
- `delete` · `(event: "delete", ...args: unknown[]): void;`
- `action` · `(event: "action", ...args: unknown[]): void;`

## 插槽

- `header-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`
- `footer` · `(scope: Record<string, unknown>) => VNode[]`
- `progress` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
