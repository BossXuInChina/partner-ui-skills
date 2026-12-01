# 级联选择 Cascader · `PortalCascader`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalCascader } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchCascader`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-cascader.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `options` | `unknown[]` | 是 | 未在公开类型中声明 |
| `modelValue` | `string \| number \| unknown[]` | 否 | 未在公开类型中声明 |
| `defaultValue` | `string \| number \| unknown[] \| null` | 否 | 未在公开类型中声明 |
| `mode` | `"single" \| "leaf" \| "all"` | 否 | 未在公开类型中声明 |
| `size` | `string` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `placeholder` | `string` | 否 | 未在公开类型中声明 |
| `open` | `boolean` | 否 | 未在公开类型中声明 |
| `defaultOpen` | `boolean` | 否 | 未在公开类型中声明 |
| `defaultExpandedKeys` | `unknown[]` | 否 | 未在公开类型中声明 |
| `inlinePanel` | `boolean` | 否 | 未在公开类型中声明 |
| `clearable` | `boolean` | 否 | 未在公开类型中声明 |
| `tagRemovable` | `boolean` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:open` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onExpand` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRemove` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onClear` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `update:open` · `(event: "update:open", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`
- `expand` · `(event: "expand", ...args: unknown[]): void;`
- `remove` · `(event: "remove", ...args: unknown[]): void;`
- `clear` · `(event: "clear", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
