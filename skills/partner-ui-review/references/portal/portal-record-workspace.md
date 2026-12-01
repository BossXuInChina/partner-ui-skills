# 记录工作区 RecordWorkspace · `PortalRecordWorkspace`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalRecordWorkspace } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchRecordWorkspace`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-record-workspace.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `toolbarClass` | `string` | 否 | 未在公开类型中声明 |
| `selectedCount` | `number` | 否 | 未在公开类型中声明 |
| `selectableCount` | `number` | 否 | 未在公开类型中声明 |
| `checked` | `boolean` | 否 | 未在公开类型中声明 |
| `indeterminate` | `boolean` | 否 | 未在公开类型中声明 |
| `onToggleAll` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `toggle-all` · `(event: "toggle-all", ...args: unknown[]): void;`

## 插槽

- `filters` · `(scope: Record<string, unknown>) => VNode[]`
- `actions` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`
- `footer` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
