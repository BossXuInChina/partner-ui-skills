<script setup>
import { computed } from 'vue';
import {
  WorkbenchIcon, WorkbenchStatusIcon, WorkbenchFileIcon, WorkbenchEmptyIcon, WorkbenchPedestalIcon,
} from '@workbench/ui-vue3';

const props = defineProps({ record: { type: Object, required: true } });
const components = { WorkbenchIcon, WorkbenchStatusIcon, WorkbenchFileIcon, WorkbenchEmptyIcon, WorkbenchPedestalIcon };
const size = computed(() => Math.min(64, Math.max(props.record.size?.width ?? 24, props.record.size?.height ?? 24)));
const imageStyle = computed(() => {
  const native = props.record.size;
  const scale = native ? size.value / Math.max(native.width, native.height) : 1;
  return {
    width: (native ? native.width * scale : size.value) + 'px',
    height: (native ? native.height * scale : size.value) + 'px',
    maskImage: props.record.mask ? `url("${props.record.image}")` : undefined,
  };
});
</script>

<template>
  <span class="icon-stage" aria-hidden="true">
    <span v-if="record.mask" class="foundation-icon-mask" :style="imageStyle"></span>
    <img v-else-if="record.image" :src="record.image" :style="imageStyle" alt="" />
    <component v-else :is="components[record.component]" :name="record.name" />
  </span>
</template>
