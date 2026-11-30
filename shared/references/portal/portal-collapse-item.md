# PortalCollapseItem · `PortalCollapseItem`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalCollapseItem } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchCollapseItem`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `showIcon` | `boolean` | 否 | 未在公开类型中声明 |
| `actionLabel` | `string` | 否 | 未在公开类型中声明 |
| `actionDisabled` | `boolean` | 否 | 未在公开类型中声明 |
| `onAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `action` · `(event: "action", ...args: unknown[]): void;`

## 插槽

- `icon` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
