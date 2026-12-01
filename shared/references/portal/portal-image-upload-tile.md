# PortalImageUploadTile · `PortalImageUploadTile`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalImageUploadTile } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchImageUploadTile`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `item` | `Record<string, unknown>` | 是 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `showName` | `boolean` | 否 | 未在公开类型中声明 |
| `downloadable` | `boolean` | 否 | 未在公开类型中声明 |
| `previewState` | `string` | 否 | 未在公开类型中声明 |
| `onPreview` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onDownload` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRemove` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRetry` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onCancel` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `preview` · `(event: "preview", ...args: unknown[]): void;`
- `download` · `(event: "download", ...args: unknown[]): void;`
- `remove` · `(event: "remove", ...args: unknown[]): void;`
- `retry` · `(event: "retry", ...args: unknown[]): void;`
- `cancel` · `(event: "cancel", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
