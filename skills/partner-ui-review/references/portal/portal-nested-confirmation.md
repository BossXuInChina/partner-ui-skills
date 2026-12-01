# 嵌套确认 Pattern · `PortalNestedConfirmation`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalNestedConfirmation } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchNestedConfirmation`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-nested-confirmation.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `parentOpen` | `boolean` | 是 | 未在公开类型中声明 |
| `childOpen` | `boolean` | 是 | 未在公开类型中声明 |
| `parentTitle` | `string` | 是 | 未在公开类型中声明 |
| `childTitle` | `string` | 是 | 未在公开类型中声明 |
| `parentSize` | `string` | 否 | 未在公开类型中声明 |
| `childSize` | `string` | 否 | 未在公开类型中声明 |
| `parentBusy` | `boolean` | 否 | 未在公开类型中声明 |
| `childBusy` | `boolean` | 否 | 未在公开类型中声明 |
| `onRequestCloseParent` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRequestCloseChild` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `request-close-parent` · `(event: "request-close-parent", ...args: unknown[]): void;`
- `request-close-child` · `(event: "request-close-child", ...args: unknown[]): void;`

## 插槽

- `parent` · `(scope: Record<string, unknown>) => VNode[]`
- `parent-footer` · `(scope: Record<string, unknown>) => VNode[]`
- `child` · `(scope: Record<string, unknown>) => VNode[]`
- `child-footer` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
