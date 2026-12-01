# 图片上传 ImageUpload · `PortalImageUpload`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalImageUpload } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchImageUpload`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-image-upload.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `modelValue` | `unknown[]` | 否 | 未在公开类型中声明 |
| `defaultValue` | `unknown[]` | 否 | 未在公开类型中声明 |
| `multiple` | `boolean` | 否 | 未在公开类型中声明 |
| `maxCount` | `number` | 否 | 未在公开类型中声明 |
| `maxSize` | `number` | 否 | 未在公开类型中声明 |
| `accept` | `string` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `showNames` | `boolean` | 否 | 未在公开类型中声明 |
| `downloadable` | `boolean` | 否 | 未在公开类型中声明 |
| `batchDownload` | `boolean` | 否 | 未在公开类型中声明 |
| `hint` | `string` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `uploadRequest` | `((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `previewState` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onReject` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onProgress` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSuccess` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onError` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onCancel` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRemove` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRetry` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onPreview` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onDownload` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onBatchDownload` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`
- `reject` · `(event: "reject", ...args: unknown[]): void;`
- `progress` · `(event: "progress", ...args: unknown[]): void;`
- `success` · `(event: "success", ...args: unknown[]): void;`
- `error` · `(event: "error", ...args: unknown[]): void;`
- `cancel` · `(event: "cancel", ...args: unknown[]): void;`
- `remove` · `(event: "remove", ...args: unknown[]): void;`
- `retry` · `(event: "retry", ...args: unknown[]): void;`
- `preview` · `(event: "preview", ...args: unknown[]): void;`
- `download` · `(event: "download", ...args: unknown[]): void;`
- `batch-download` · `(event: "batch-download", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
