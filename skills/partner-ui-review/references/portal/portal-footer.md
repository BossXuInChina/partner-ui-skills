# 页脚 Footer · `PortalFooter`

来源包 `huawei-partner-portal-ui@0.3.0`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalFooter } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchFooter`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-footer.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.6.0` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `alignment` | `"edges" \| "centered"` | 否 | 未在公开类型中声明 |
| `copyright` | `string` | 否 | 未在公开类型中声明 |
| `registration` | `Record<string, unknown>` | 否 | 未在公开类型中声明 |
| `links` | `unknown[]` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `onSelect` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `select` · `(event: "select", ...args: unknown[]): void;`

## 插槽

- `copyright` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
