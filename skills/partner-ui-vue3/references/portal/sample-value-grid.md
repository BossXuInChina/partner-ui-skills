# 五项合作价值

首页与合作 · 完整楼层 · huawei-partner-portal-ui@0.4.2

上排三张、下排两张，每张卡片都能直达对应业务。

在六列网格里，前三张卡各跨两列，后两张各跨三列。重点卡片用 v-portal-card-glow 开启流光，减少动态效果时停用跟随。

## 预览与验收

将鼠标沿卡片边缘移动，查看流光。点击按钮可关注合作方向。

在较窄的容器中查看单列排列。业务页上每张卡都应进入对应的服务。

## ValueGrid.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { ref, useId } from 'vue';
import {
  PortalFloor,
  PortalMediaCard,
  PortalButton,
  usePortalValues,
  vPortalCardGlow,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ images?: string[] }>();
const group = useId();
const benefits = [
  ['联合创新', '在联合实验室验证解决方案'],
  ['能力提升', '根据岗位选择培训课程'],
  ['市场拓展', '参与伙伴联合营销活动'],
  ['销售支持', '使用选型和报价工具'],
  ['服务交付', '查阅部署和运维资料'],
];
const selected = ref(0);
</script>

<template>
  <PortalFloor title="合作价值">
    <div class="pt-value-grid">
      <PortalMediaCard
        v-for="([title, summary], index) in benefits"
        :key="title"
        v-portal-card-glow
        variant="display-tinted"
        class="pt-value-tile pt-card--content"
      >
        <template #media>
          <img
            v-if="images?.[index]"
            class="pt-value-image"
            :src="images[index]"
            alt=""
          />
          <strong
            v-else
            class="pt-value-id"
            >0{{ index + 1 }}</strong
          >
        </template>
        <template #content>
          <h3
            :id="group + index"
            class="pt-card-title"
          >
            {{ title }}
          </h3>
          <p>{{ summary }}</p>
        </template>
        <template #actions
          ><PortalButton
            :id="group + 'pick' + index"
            size="small"
            :appearance="selected === index ? 'primary' : 'secondary'"
            :aria-labelledby="group + 'pick' + index + ' ' + group + index"
            :aria-pressed="selected === index"
            @click="selected = index"
            >{{ selected === index ? '已关注' : '关注' }}</PortalButton
          ></template
        >
      </PortalMediaCard>
    </div>
  </PortalFloor>
</template>

<style scoped>
.pt-value-grid {
  container: pt-values / inline-size;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: var(--wb-spacing-layout-card-gap);
}
.pt-value-tile {
  grid-column: span 2;
  max-width: none;
}
.pt-value-tile:nth-last-child(-n + 2) {
  grid-column: span 3;
}
.pt-value-image {
  display: block;
  object-fit: cover;
  width: 100%;
  height: clamp(80px, 12cqi, 114px);
}
.pt-value-id {
  display: block;
  width: 100%;
  padding: var(--wb-spacing-component-md) 0;
  text-align: center;
  background: linear-gradient(135deg, var(--wb-color-alert-subtle), var(--wb-color-info-primary-subtler));
  font-size: var(--wb-font-headline-l-font-size);
  color: var(--wb-color-text-primary);
}
@container pt-values (width < 600px) {
  .pt-value-grid .pt-value-tile:nth-child(n) {
    grid-column: 1/-1;
  }
}
</style>
```
