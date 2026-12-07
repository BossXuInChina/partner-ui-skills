# 顶部导航 Top Navigation · `PortalTopNav`

来源包 `huawei-partner-portal-ui@0.3.0`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalTopNav } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchTopNav`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-top-nav.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.6.0` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `mode` | `"portal" \| "workbench"` | 否 | 未在公开类型中声明 |
| `userState` | `"guest" \| "authenticated"` | 否 | 未在公开类型中声明 |
| `alignment` | `"edges" \| "centered"` | 否 | 未在公开类型中声明 |
| `compactMode` | `"auto" \| "mobile" \| "desktop"` | 否 | 未在公开类型中声明 |
| `brandTitle` | `string` | 否 | 未在公开类型中声明 |
| `activeTab` | `string` | 否 | 未在公开类型中声明 |
| `currentSite` | `string` | 否 | 未在公开类型中声明 |
| `showSiteSwitcher` | `boolean` | 否 | 未在公开类型中声明 |
| `currentLanguage` | `string` | 否 | 未在公开类型中声明 |
| `tabs` | `unknown[]` | 否 | 未在公开类型中声明 |
| `sites` | `unknown[]` | 否 | 未在公开类型中声明 |
| `languages` | `unknown[]` | 否 | 未在公开类型中声明 |
| `userMenuItems` | `unknown[]` | 否 | 未在公开类型中声明 |
| `tabMenus` | `Record<string, unknown>` | 否 | 未在公开类型中声明 |
| `actions` | `unknown[] \| null` | 否 | 未在公开类型中声明 |
| `onUpdate:activeTab` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelectSite` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelectLanguage` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelectUserAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelectTabEntry` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onNavigate` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onSearch` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onNotification` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onLogin` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onRegister` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |
| `onAction` | `(...args: unknown[]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `update:activeTab` · `(event: "update:activeTab", ...args: unknown[]): void;`
- `select-site` · `(event: "select-site", ...args: unknown[]): void;`
- `select-language` · `(event: "select-language", ...args: unknown[]): void;`
- `select-user-action` · `(event: "select-user-action", ...args: unknown[]): void;`
- `select-tab-entry` · `(event: "select-tab-entry", ...args: unknown[]): void;`
- `navigate` · `(event: "navigate", ...args: unknown[]): void;`
- `search` · `(event: "search", ...args: unknown[]): void;`
- `notification` · `(event: "notification", ...args: unknown[]): void;`
- `login` · `(event: "login", ...args: unknown[]): void;`
- `register` · `(event: "register", ...args: unknown[]): void;`
- `action` · `(event: "action", ...args: unknown[]): void;`

[Portal 页面规则](../portal.md)
