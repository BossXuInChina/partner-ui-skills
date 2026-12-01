# PortalDatePanel · `PortalDatePanel`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalDatePanel } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchDatePanel`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `visibleDate` | `unknown` | 是 | 未在公开类型中声明 |
| `view` | `string` | 否 | 未在公开类型中声明 |
| `yearStart` | `number` | 否 | 未在公开类型中声明 |
| `selected` | `unknown[]` | 否 | 未在公开类型中声明 |
| `range` | `boolean` | 否 | 未在公开类型中声明 |
| `hoverValue` | `string` | 否 | 未在公开类型中声明 |
| `today` | `unknown` | 是 | 未在公开类型中声明 |
| `isDisabled` | `((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `showPrev` | `boolean` | 否 | 未在公开类型中声明 |
| `showNext` | `boolean` | 否 | 未在公开类型中声明 |
| `dateMarkers` | `Record<string, unknown> \| null` | 否 | 未在公开类型中声明 |
| `showEmptyMarkers` | `boolean` | 否 | 未在公开类型中声明 |
| `fluid` | `boolean` | 否 | 未在公开类型中声明 |
| `onChoose` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onNavigate` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChangeView` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onHover` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `choose` · `(event: "choose", ...args: unknown[]): void;`
- `navigate` · `(event: "navigate", ...args: unknown[]): void;`
- `changeView` · `(event: "changeView", ...args: unknown[]): void;`
- `hover` · `(event: "hover", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
