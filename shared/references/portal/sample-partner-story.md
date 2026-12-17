# 伙伴访谈

首页与合作 · 完整楼层 · huawei-partner-portal-ui@0.4.2

选择头像展开故事，也可以用方向键切换人物。

用楼层承载访谈摘要，在对话框中展开故事。关闭后，焦点回到刚才阅读的入口。

## 预览与验收

打开访谈，按 Esc 关闭，检查焦点是否回到阅读按钮。

在业务页用左右键换人，再打开访谈。按 Esc 后应回到同一个人物。

## PartnerStory.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { PortalFloor, PortalModal, PortalButton, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ image?: string }>();
const open = ref(false);
</script>

<template>
  <PortalFloor title="伙伴访谈">
    <article class="pt-interview">
      <img
        v-if="image"
        :src="image"
        alt=""
      />
      <div>
        <h3 class="pt-card-title">园区网络如何分阶段升级？</h3>
        <p>从试点楼宇开始，分批迁移业务。</p>
        <PortalButton
          appearance="secondary"
          @click="open = true"
          >阅读访谈</PortalButton
        >
      </div>
    </article>
  </PortalFloor>
  <PortalModal
    v-model="open"
    title="园区网络升级"
    size="s"
    readonly
  >
    <h3 class="pt-card-title">如何确定试点范围？</h3>
    <p>
      先选取典型的办公区和会议室，记录高峰时段的网络体验。试点完成后复测，再安排其他楼宇的迁移。
    </p>
  </PortalModal>
</template>

<style scoped>
.pt-interview {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wb-spacing-layout-section-gap);
  align-items: center;
}
.pt-interview img {
  width: min(100%, 280px);
  aspect-ratio: 16/10;
  object-fit: cover;
  object-position: center 18%;
  border-radius: var(--wb-radius-lg);
}
</style>
```
