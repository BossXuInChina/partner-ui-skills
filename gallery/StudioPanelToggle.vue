<script setup>
import { nextTick } from 'vue';
const props = defineProps({
  expanded: Boolean,
  side: { type: String, default: 'left' },
  label: String,
  controls: String,
});
const emit = defineEmits(['toggle']);
async function toggle(event) {
  const trigger = event.currentTarget;
  emit('toggle');
  await nextTick();
  if (trigger.isConnected && trigger.getClientRects().length) return;
  const buttons = document.querySelectorAll(
    `.studio-panel-toggle[aria-controls="${props.controls}"]`,
  );
  Array.from(buttons)
    .find((button) => button.getClientRects().length)
    ?.focus();
}
</script>
<template>
  <button
    type="button"
    class="icon-button studio-panel-toggle"
    :aria-expanded="expanded"
    :aria-controls="controls"
    :aria-label="`${expanded ? '收起' : '展开'}${label}`"
    :title="`${expanded ? '收起' : '展开'}${label}`"
    @click="toggle"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="2"
      />
      <path :d="side === 'left' ? 'M9 4v16' : 'M15 4v16'" />
    </svg>
  </button>
</template>
