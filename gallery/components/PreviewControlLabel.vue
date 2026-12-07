<script setup>
import { ref } from 'vue';
import { WorkbenchIcon, WorkbenchTooltip } from '@workbench/ui-vue3';

const helpOpen = ref(false);
defineProps({
  label: { type: String, required: true },
  inputId: String,
  description: String,
  descriptionId: String,
});
</script>

<template>
  <span class="preview-control-heading">
    <label
      v-if="inputId"
      class="preview-control-label"
      :for="inputId"
      >{{ label }}</label
    >
    <span v-else>{{ label }}</span>
    <template v-if="description">
      <WorkbenchTooltip
        v-model:open="helpOpen"
        :content="description"
        placement="top"
      >
        <template #trigger="{ aria }">
          <button
            type="button"
            class="preview-help"
            aria-label="参数说明"
            :aria-description="label"
            v-bind="aria"
            @click="helpOpen = true"
          >
            <WorkbenchIcon name="问号/大小=16,面性=off" />
          </button>
        </template>
      </WorkbenchTooltip>
      <small
        :id="descriptionId"
        hidden
        >{{ description }}</small
      >
    </template>
  </span>
</template>
