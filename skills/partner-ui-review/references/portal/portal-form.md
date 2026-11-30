# 表单 Form · `PortalForm`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalForm } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchForm`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-form.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `titleVisible` | `boolean` | 否 | 未在公开类型中声明 |
| `model` | `Record<string, unknown>` | 是 | 未在公开类型中声明 |
| `density` | `"comfortable" \| "compact"` | 否 | 未在公开类型中声明 |
| `mode` | `"readonly" \| "editable" \| "mixed"` | 否 | 未在公开类型中声明 |
| `labelPosition` | `"top" \| "left"` | 否 | 未在公开类型中声明 |
| `labelWidth` | `string` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `singleLine` | `boolean` | 否 | 未在公开类型中声明 |
| `showGrid` | `boolean` | 否 | 未在公开类型中声明 |
| `onSubmit` | `(...args: [value: {model: Record<string, unknown>}]) => unknown` | 否 | 未在公开类型中声明 |
| `onInvalid` | `(...args: [value: FormValidation]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `submit` · `(event: "submit", ...args: [value: {model: Record<string, unknown>}]): void;`
- `invalid` · `(event: "invalid", ...args: [value: FormValidation]): void;`

## 插槽

- `default` · `(scope: Record<string, unknown>) => VNode[]`
- `actions` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
