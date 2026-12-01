# 时间轴 Timeline · `PortalTimeline`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTimeline } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTimeline`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-timeline.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `items` | `unknown[]` | 否 | 未在公开类型中声明 |
| `nodeType` | `"dot" \| "icon"` | 否 | 未在公开类型中声明 |
| `label` | `string` | 否 | 未在公开类型中声明 |
| `layout` | `"standard" \| "compact"` | 否 | 未在公开类型中声明 |

## 插槽

- `node` · `(scope: Record<string, unknown>) => VNode[]`
- `time` · `(scope: Record<string, unknown>) => VNode[]`
- `image` · `(scope: Record<string, unknown>) => VNode[]`
- `title` · `(scope: Record<string, unknown>) => VNode[]`
- `description` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
