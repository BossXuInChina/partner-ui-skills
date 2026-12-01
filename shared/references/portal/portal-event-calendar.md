# 事件日历与日程列表 EventCalendar Block · `PortalEventCalendar`

来源包 `huawei-partner-portal-ui@0.3.0-dev.20261121.1`，声明文件 `package/dist-lib/workbench.d.ts`。

`import { PortalEventCalendar } from 'huawei-partner-portal-ui'`

Portal 名字来自 Workbench 导出 `WorkbenchEventCalendar`。
公开 API 和用法沿用 [Workbench 资产说明](../workbench/wb-event-calendar.md)。
以下类型取自锁定的 `@workbench/ui-vue3@0.5.1-dev.20261121.1` 的 `package/dist/index.d.ts`。

## Props

| 属性 | 类型 | 必填 | 声明的默认值类型 |
| --- | --- | --- | --- |
| `events` | `EventCalendarEvent[]` | 是 | 未在公开类型中声明 |
| `initialDate` | `string` | 是 | 未在公开类型中声明 |
| `today` | `Date` | 否 | 未在公开类型中声明 |
| `ariaLabel` | `string` | 否 | 未在公开类型中声明 |
| `agendaLabel` | `string` | 否 | 未在公开类型中声明 |
| `emptyText` | `string` | 否 | 未在公开类型中声明 |
| `onOpen` | `(...args: [event: EventCalendarEvent]) => unknown` | 否 | 未在公开类型中声明 |
| `onSelect` | `(...args: [date: string]) => unknown` | 否 | 未在公开类型中声明 |

## 事件

- `open` · `(event: "open", ...args: [event: EventCalendarEvent]): void;`
- `select` · `(event: "select", ...args: [date: string]): void;`

[Portal 页面规则](../portal.md)
