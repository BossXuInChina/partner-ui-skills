# Portal 岗位学习模板

- `Page.vue` 包含学习概览、岗位课程、学习级别切换和课程详情。页面壳与楼层直接消费 Portal 公开组件。
- `mocks/api.ts` 是独立 Demo 的可编辑数据，`api.ts` 定义宿主可以替换的数据接口。
- 改已有 UCD 时从它自己的 Vue 源码和锁文件开始。新增页面可以用本模板作为起点，在独立 Demo 里修改示例数据，或在已有宿主注入自己的 API。
- 独立 Demo 可用 `pnpm test` 检查切换学习级别和打开课程详情。可用 `pnpm run build:standalone-html` 生成离线预览。
