# PortalUploadFileList · `PortalUploadFileList`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalUploadFileList } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchUploadFileList`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `files` | `unknown[]` | 否 | 未在公开类型中声明 |
| `listType` | `string` | 否 | 未在公开类型中声明 |
| `background` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `previewState` | `string` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `onRemove` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRetry` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPause` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onResume` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPreview` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onDownload` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `remove` · `(event: "remove", ...args: unknown[]): void;`
- `retry` · `(event: "retry", ...args: unknown[]): void;`
- `pause` · `(event: "pause", ...args: unknown[]): void;`
- `resume` · `(event: "resume", ...args: unknown[]): void;`
- `preview` · `(event: "preview", ...args: unknown[]): void;`
- `download` · `(event: "download", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
