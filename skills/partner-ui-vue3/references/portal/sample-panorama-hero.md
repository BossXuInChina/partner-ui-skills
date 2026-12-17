# 全幅主视觉

开放平台 · 横幅 · huawei-partner-portal-ui@0.4.0

保留整幅背景和左侧文字空间，适配宽屏与手机。

panorama 变体使用整幅背景图。把画面主体放在右半侧，给左侧标题与操作留出阅读区域。

## 预览与验收

点击“下一步”逐条查看接入步骤，观察全幅背景与文案的位置。

切换引导内容，检查最长一句的换行。手机端图文不应重叠。

## PanoramaHero.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { PortalHero, usePortalValues } from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
defineProps<{ image?: string }>();
const steps = [
  '确认业务场景与所需接口。',
  '阅读接口说明，确认调用权限。',
  '核对请求示例和返回结果。',
];
const step = ref(0);
</script>

<template>
  <PortalHero
    variant="panorama"
    :image="image"
    title="伙伴开放平台"
    :subtitle="steps[step]"
    :action-label="step === steps.length - 1 ? '重新查看' : '下一步'"
    @action="step = (step + 1) % steps.length"
  />
</template>
```
