# 只读表单字段组 ReadonlyFields · `PortalReadonlyFields`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalReadonlyFields } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchReadonlyFields`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-readonly-fields.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 是 | 未在公开类型中声明 |
| `titleVisible` | `boolean` | 否 | 未在公开类型中声明 |
| `model` | `Record<string, unknown>` | 是 | 未在公开类型中声明 |
| `fields` | `ReadonlyField[]` | 是 | 未在公开类型中声明 |
| `columns` | `1 \| 2 \| 3 \| 4` | 否 | 未在公开类型中声明 |
| `labelPosition` | `string` | 否 | 未在公开类型中声明 |
| `labelWidth` | `string` | 否 | 未在公开类型中声明 |
| `density` | `string` | 否 | 未在公开类型中声明 |
| `onCopy` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `copy` · `(event: "copy", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
