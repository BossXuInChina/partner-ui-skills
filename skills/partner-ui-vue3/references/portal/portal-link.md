# 文字链接 Link · `PortalLink`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalLink } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchLink`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-link.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `href` | `string` | 是 | 未在公开类型中声明 |
| `target` | `string` | 否 | 未在公开类型中声明 |
| `rel` | `string` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `onClick` | `(...args: [event: MouseEvent]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `click` · `(event: "click", ...args: [event: MouseEvent]): void;`

## 插槽

- `icon` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
