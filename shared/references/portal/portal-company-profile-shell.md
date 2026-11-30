# 公司资料外壳 Block · `PortalCompanyProfileShell`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalCompanyProfileShell } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchCompanyProfileShell`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-company-profile-shell.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `primaryItems` | `unknown[]` | 是 | 未在公开类型中声明 |
| `secondaryItems` | `unknown[]` | 否 | 未在公开类型中声明 |
| `secondaryParent` | `string` | 否 | 未在公开类型中声明 |
| `initialPrimary` | `string` | 否 | 未在公开类型中声明 |
| `initialSecondary` | `string` | 否 | 未在公开类型中声明 |
| `navigation` | `Record<string, unknown>` | 是 | 未在公开类型中声明 |
| `breadcrumbs` | `unknown[]` | 否 | 未在公开类型中声明 |
| `identity` | `Record<string, unknown>` | 是 | 未在公开类型中声明 |
| `primaryLabel` | `string` | 否 | 未在公开类型中声明 |
| `secondaryLabel` | `string` | 否 | 未在公开类型中声明 |
| `contentLabel` | `string` | 否 | 未在公开类型中声明 |
| `contentClass` | `string \| unknown[] \| Record<string, unknown> \| ((...args: never[]) => unknown)` | 否 | 未在公开类型中声明 |
| `onUpdate:primary` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onUpdate:secondary` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onNavigationAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onBreadcrumbNavigate` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:primary` · `(event: "update:primary", ...args: unknown[]): void;`
- `update:secondary` · `(event: "update:secondary", ...args: unknown[]): void;`
- `navigation-action` · `(event: "navigation-action", ...args: unknown[]): void;`
- `breadcrumb-navigate` · `(event: "breadcrumb-navigate", ...args: unknown[]): void;`

## 插槽

- `secondary-content` · `(scope: Record<string, unknown>) => VNode[]`
- `primary-content` · `(scope: Record<string, unknown>) => VNode[]`
- `hint` · `(scope: Record<string, unknown>) => VNode[]`
- `footer` · `(scope: Record<string, unknown>) => VNode[]`

[Portal 页面规则](../portal.md)
