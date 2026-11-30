# PortalCascaderPanel · `PortalCascaderPanel`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalCascaderPanel } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchCascaderPanel`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `constrained` | `boolean` | 否 | 未在公开类型中声明 |
| `options` | `unknown[]` | 是 | 未在公开类型中声明 |
| `index` | `unknown` | 是 | 未在公开类型中声明 |
| `path` | `unknown[]` | 是 | 未在公开类型中声明 |
| `selected` | `unknown[]` | 是 | 未在公开类型中声明 |
| `mode` | `string` | 否 | 未在公开类型中声明 |
| `columnSelection` | `"single" \| "multiple" \| "none"` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `onExpand` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChoose` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onToggle` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onClose` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `expand` · `(event: "expand", ...args: unknown[]): void;`
- `choose` · `(event: "choose", ...args: unknown[]): void;`
- `toggle` · `(event: "toggle", ...args: unknown[]): void;`
- `close` · `(event: "close", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
