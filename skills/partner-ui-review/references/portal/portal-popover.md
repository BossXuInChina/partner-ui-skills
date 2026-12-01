# 气泡框 Popover · `PortalPopover`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalPopover } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchPopover`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-popover.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `placement` | `"top-start" \| "top" \| "top-end" \| "right-start" \| "right" \| "right-end" \| "bottom-start" \| "bottom" \| "bottom-end" \| "left-start" \| "left" \| "left-end"` | 否 | 未在公开类型中声明 |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `open` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:open` | `(...args: [value: boolean]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:open` · `(event: "update:open", ...args: [value: boolean]): void;`

## 插槽

- `trigger` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
