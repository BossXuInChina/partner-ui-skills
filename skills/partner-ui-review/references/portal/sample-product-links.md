# 产品支持目录

资料与工具 · 横幅 · huawei-partner-portal-ui@0.4.0

按主题分组浏览，点选条目查看资料说明与下载选项。

每个主题使用一组链接。已有地址可使用 hrefFor，需打开资料预览时用 item 插槽承载操作。

## 预览与验收

切换目录条目，查看每个条目对应的准备事项。

选择不同条目，检查说明与标题匹配。业务页还可下载核对表。

## ProductLinks.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import {
  PortalSubBanner,
  PortalLinkSections,
  PortalButton,
  usePortalValues,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ image?: string }>();
const sections = [{ title: '部署准备', items: ['设备清单', '机房条件', '网络规划'] }];
const description: Record<string, string> = {
  设备清单: '按型号、数量和位置核对到货设备。',
  机房条件: '确认机柜空间、供电与散热条件。',
  网络规划: '检查链路、地址和管理网络规划。',
};
const item = ref(sections[0].items[0]);
</script>

<template>
  <PortalSubBanner
    title="产品支持"
    subtitle="从准备到交付"
    :image="image"
  />
  <PortalLinkSections :sections="sections">
    <template #item="{ item: label }"
      ><PortalButton
        appearance="text"
        :aria-pressed="label === item"
        @click="item = label"
        >{{ label }}</PortalButton
      ></template
    >
  </PortalLinkSections>
  <p role="status">
    <strong>{{ item }}</strong> · {{ description[item] }}
  </p>
</template>
```
