# 步骤条 Steps · `PortalSteps`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalSteps } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchSteps`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-steps.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `items` | `unknown[]` | 是 | 未在公开类型中声明 |
| `modelValue` | `number` | 否 | 未在公开类型中声明 |
| `current` | `number` | 否 | 未在公开类型中声明 |
| `variant` | `string` | 否 | 未在公开类型中声明 |
| `size` | `string` | 否 | 未在公开类型中声明 |
| `compactEdges` | `boolean` | 否 | 未在公开类型中声明 |
| `nodeType` | `string` | 否 | 未在公开类型中声明 |
| `readonly` | `boolean` | 否 | 未在公开类型中声明 |
| `disabled` | `boolean` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `onUpdate:modelValue` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onChange` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:modelValue` · `(event: "update:modelValue", ...args: unknown[]): void;`
- `change` · `(event: "change", ...args: unknown[]): void;`

## 插槽

- `icon` · `(scope: Record<string, unknown>) => VNode[]`
- `title` · `(scope: Record<string, unknown>) => VNode[]`
- `description` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
