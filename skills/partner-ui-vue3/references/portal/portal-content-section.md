# 内容分区 ContentSection · `PortalContentSection`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalContentSection } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchContentSection`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-content-section.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `title` | `string` | 否 | 未在公开类型中声明 |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | 否 | 未在公开类型中声明 |

## 插槽

- `heading` · `(scope: Record<string, unknown>) => VNode[]`
- `actions` · `(scope: Record<string, unknown>) => VNode[]`
- `meta` · `(scope: Record<string, unknown>) => VNode[]`
- `default` · `(scope: Record<string, unknown>) => VNode[]`
- `footer` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
