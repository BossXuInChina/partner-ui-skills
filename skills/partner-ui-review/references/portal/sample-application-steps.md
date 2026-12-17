# 五步认证申请

首页与合作 · 业务片段 · huawei-partner-portal-ui@0.4.2

从填写公司资料到预览提交，支持保存草稿和回改。

用同一份表单模型保存每步内容，校验当前步骤后才前进。样例只演示检查状态，提交与草稿由业务页管理。

## 预览与验收

勾选当前步骤后继续。返回上一步时，已核对的内容会保留。

完成一次检查，前进再返回，确认勾选保留。业务页还可保存后续填。

## ApplicationSteps.vue

宿主先加载 `@workbench/ui-vue3/styles.css`。如需配图，由宿主传入。

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import {
  PortalButton,
  PortalSteps,
  PortalForm,
  PortalFormItem,
  PortalCheckbox,
  usePortalValues,
} from 'huawei-partner-portal-ui';
import 'huawei-partner-portal-ui/styles.css';

usePortalValues();
const steps = ['资料', '达标', '协议', '申报', '预览'].map((title, id) => ({
  key: String(id),
  title,
}));
const form = reactive({ ready: [false, false, false, false, false] });
const instructions = [
  '核对公司名称、目标等级和认证范围。',
  '核对本期业绩、能力要求和证明材料。',
  '逐项阅读协议内容，确认签署主体。',
  '填写申报信息，核对相关补充说明。',
  '检查所有信息。需要修改时，可返回上一步。',
];
const current = ref(0);
</script>

<template>
  <div class="pt-check">
    <div class="pt-check__track">
      <PortalSteps
        :items="steps"
        :model-value="current"
        compact-edges
        aria-label="申请进度"
      />
    </div>
    <section>
      <strong>第 {{ current + 1 }} / {{ steps.length }} 步 · {{ steps[current].title }}</strong>
      <p>{{ instructions[current] }}</p>
    </section>
    <PortalForm
      title="申请检查"
      :model="form"
    >
      <PortalFormItem
        label="当前步骤"
        prop="ready"
      >
        <PortalCheckbox
          v-model="form.ready[current]"
          :label="'已核对' + steps[current].title"
        />
      </PortalFormItem>
    </PortalForm>
    <div class="pt-actions">
      <PortalButton
        appearance="secondary"
        :disabled="!current"
        @click="current--"
        >上一步</PortalButton
      >
      <PortalButton
        v-if="current < steps.length - 1"
        :disabled="!form.ready[current]"
        @click="current++"
        >下一步</PortalButton
      >
      <span
        v-else
        role="status"
        >{{ form.ready.every(Boolean) ? '检查完成' : '请确认预览内容' }}</span
      >
    </div>
  </div>
</template>

<style scoped>
.pt-check {
  container: pt-check / inline-size;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--wb-spacing-layout-section-gap);
}
@container pt-check (width < 420px) {
  .pt-check__track {
    display: none;
  }
  .pt-check .pt-actions {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
}
.pt-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--wb-spacing-component-md);
}
.pt-check section {
  padding: var(--wb-spacing-component-lg);
  background: var(--wb-color-surface-floor);
  border-radius: var(--wb-radius-lg);
}
.pt-check p {
  margin: var(--wb-spacing-component-sm) 0 0;
}
</style>
```
