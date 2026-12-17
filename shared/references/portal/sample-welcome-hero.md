# 分栏主视觉

首页与合作 · 横幅 · huawei-partner-portal-ui@0.4.0

桌面端左右分栏，手机端将主图移至标题下方。

用 welcome 变体安排左右两栏。标题、说明和操作都保留为文字，右侧插图放进 media 插槽。

## 预览与验收

点击“了解合作方向”，切换副标题。缩窄窗口，观察插图如何移到文字下方。

缩窄窗口，确认插图移至文案下方，主按钮仍可操作。

## WelcomeHero.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { PortalHero, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ image?: string }>();
const expanded = ref(false);
</script>

<template>
  <PortalHero
    variant="welcome"
    title="携手万千伙伴，共创数智未来"
    :subtitle="
      expanded
        ? '从销售、服务和解决方案三种合作方向中选择适合企业的身份。'
        : '了解伙伴计划，开启与华为的合作。'
    "
    :action-label="expanded ? '收起合作方向' : '了解合作方向'"
    @action="expanded = !expanded"
  >
    <template
      v-if="image"
      #media
      ><img
        :src="image"
        alt=""
        class="pt-welcome-image"
    /></template>
  </PortalHero>
</template>

<style scoped>
.pt-welcome-image {
  display: block;
  width: 100%;
  max-height: 300px;
  object-fit: contain;
}
</style>
```
