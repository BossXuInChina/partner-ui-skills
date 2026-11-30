# 标签 Tag · `PortalTag`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTag } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTag`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-tag.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `label` | `string \| number` | 是 | 未在公开类型中声明 |
| `variant` | `"basic" \| "status-subtle" \| "status-dot" \| "category" \| "corner" \| "status-primary"` | 否 | 未在公开类型中声明 |
| `size` | `"small" \| "medium" \| "large"` | 否 | 未在公开类型中声明 |
| `status` | `"waiting" \| "info" \| "success" \| "warning" \| "alert" \| "error" \| "none"` | 否 | 未在公开类型中声明 |
| `categoryIndex` | `number` | 否 | 未在公开类型中声明 |
| `cornerTone` | `"new" \| "hot" \| "discount" \| "off"` | 否 | 未在公开类型中声明 |
| `placement` | `"top-left" \| "top-right"` | 否 | 未在公开类型中声明 |
| `action` | `"none" \| "add" \| "remove"` | 否 | 未在公开类型中声明 |
| `showFull` | `boolean` | 否 | 未在公开类型中声明 |
| `interactive` | `boolean` | 否 | 未在公开类型中声明 |
| `selected` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `onSelect` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onAdd` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRemove` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `select` · `(event: "select", ...args: unknown[]): void;`
- `add` · `(event: "add", ...args: unknown[]): void;`
- `remove` · `(event: "remove", ...args: unknown[]): void;`

## 插槽

- `icon` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
