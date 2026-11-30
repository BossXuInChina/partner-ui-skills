# 穿梭框 Transfer · `PortalTransfer`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTransfer } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTransfer`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-transfer.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `items` | `unknown[]` | 否 | 未在公开类型中声明 |
| `modelValue` | `unknown[]` | 否 | 未在公开类型中声明 |
| `defaultValue` | `unknown[]` | 否 | 未在公开类型中声明 |
| `checkedKeys` | `Record<string, unknown>` | 否 | 未在公开类型中声明 |
| `defaultCheckedKeys` | `Record<string, unknown>` | 否 | 未在公开类型中声明 |
| `mode` | `"manual" \| "auto"` | 否 | 未在公开类型中声明 |
| `titles` | `unknown[]` | 否 | 未在公开类型中声明 |
| `searchable` | `boolean` | 否 | 未在公开类型中声明 |
| `pagination` | `boolean` | 否 | 未在公开类型中声明 |
| `pageSize` | `number` | 否 | 未在公开类型中声明 |
| `defaultExpandedKeys` | `unknown[]` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:checkedKeys` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onCheck` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSearch` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPageChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `update:checkedKeys` · `(event: "update:checkedKeys", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`
- `check` · `(event: "check", ...args: unknown[]): void;`
- `search` · `(event: "search", ...args: unknown[]): void;`
- `page-change` · `(event: "page-change", ...args: unknown[]): void;`

## 插槽

- `item` · `(scope: Record<string, unknown>) => VNode[]`
- `empty` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
