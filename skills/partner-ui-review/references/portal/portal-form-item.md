# PortalFormItem · `PortalFormItem`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalFormItem } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchFormItem`。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `prop` | `string` | 否 | 未在公开类型中声明 |
| `modelValue` | `unknown` | 否 | 未在公开类型中声明 |
| `required` | `boolean` | 否 | 未在公开类型中声明 |
| `hint` | `string` | 否 | 未在公开类型中声明 |
| `labelPosition` | `"top" \| "left"` | 否 | 未在公开类型中声明 |
| `labelWidth` | `string` | 否 | 未在公开类型中声明 |
| `label` | `string` | 是 | 未在公开类型中声明 |
| `mode` | `"" \| "readonly" \| "editable"` | 否 | 未在公开类型中声明 |
| `size` | `"" \| "s" \| "base" \| "m" \| "l" \| "xl"` | 否 | 未在公开类型中声明 |
| `rules` | `FormRule[]` | 否 | 未在公开类型中声明 |
| `validateStatus` | `"" \| "error"` | 否 | 未在公开类型中声明 |
| `message` | `string` | 否 | 未在公开类型中声明 |
| `formatter` | `((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |

## 插槽

- `readonly` · `(scope: Record<string, unknown>) => VNode[]`
- `readonly-actions` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
