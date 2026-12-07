# 经营助手工作台交付说明

模板提供 Vue 3 SFC、经营事项假定 API、独立预览数据、通用聊天呈现和业务洞察渲染器。生成后通过 `preview-entry/dev-entry.ts` 注入模拟接口，生产路由通过 `createFeatureRoutes(api, options)` 注入正式适配器。

宿主接入时确认数据字段、发送给助手的业务快照范围、接口权限、持久化命名空间、错误处理和幂等更新。按实际验证更新生成物的 `delivery.json`。
