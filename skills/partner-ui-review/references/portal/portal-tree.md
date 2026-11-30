# 结构树 Tree · `PortalTree`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTree } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTree`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-tree.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `items` | `unknown[]` | 否 | 未在公开类型中声明 |
| `modelValue` | `string \| number` | 否 | 未在公开类型中声明 |
| `expandedKeys` | `unknown[]` | 否 | 未在公开类型中声明 |
| `defaultExpandedKeys` | `unknown[]` | 否 | 未在公开类型中声明 |
| `checkedKeys` | `unknown[]` | 否 | 未在公开类型中声明 |
| `defaultCheckedKeys` | `unknown[]` | 否 | 未在公开类型中声明 |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `titleIcon` | `string` | 否 | 未在公开类型中声明 |
| `showCount` | `boolean` | 否 | 未在公开类型中声明 |
| `searchable` | `boolean` | 否 | 未在公开类型中声明 |
| `search` | `string` | 否 | 未在公开类型中声明 |
| `placeholder` | `string` | 否 | 未在公开类型中声明 |
| `checkable` | `boolean` | 否 | 未在公开类型中声明 |
| `checkStrictly` | `boolean` | 否 | 未在公开类型中声明 |
| `showLine` | `boolean` | 否 | 未在公开类型中声明 |
| `showIcons` | `boolean` | 否 | 未在公开类型中声明 |
| `editable` | `boolean` | 否 | 未在公开类型中声明 |
| `showActions` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `emptyText` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:expandedKeys` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:checkedKeys` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:search` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelect` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onExpand` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onCheck` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRename` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onDelete` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onMore` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `update:expandedKeys` · `(event: "update:expandedKeys", ...args: unknown[]): void;`
- `update:checkedKeys` · `(event: "update:checkedKeys", ...args: unknown[]): void;`
- `update:search` · `(event: "update:search", ...args: unknown[]): void;`
- `select` · `(event: "select", ...args: unknown[]): void;`
- `expand` · `(event: "expand", ...args: unknown[]): void;`
- `check` · `(event: "check", ...args: unknown[]): void;`
- `rename` · `(event: "rename", ...args: unknown[]): void;`
- `delete` · `(event: "delete", ...args: unknown[]): void;`
- `more` · `(event: "more", ...args: unknown[]): void;`

## 插槽

- `title-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `label` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
