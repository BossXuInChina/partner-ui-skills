<script setup>
import { nextTick, useId } from 'vue';
import { WorkbenchIcon } from '@workbench/ui-vue3';

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Array, required: true },
  modelValue: { type: [String, Number, Boolean], default: '' },
  disabled: Boolean,
  describedBy: { type: String, default: undefined },
});
const emit = defineEmits(['update:modelValue']);
const instanceId = useId();
const buttonId = (index) => `${props.id}-${instanceId}-option-${index}`;
function move(event, index) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key))
    return;
  event.preventDefault();
  if (props.disabled) return;
  const last = props.options.length - 1;
  const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
  const target =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? last
        : (index + direction + props.options.length) % props.options.length;
  emit('update:modelValue', props.options[target].value);
  nextTick(() => document.getElementById(buttonId(target))?.focus());
}
</script>

<template>
  <section
    :id="id"
    class="inspector-section preview-controls__states"
  >
    <div class="inspector-section-heading">
      <h2 :id="`${id}-${instanceId}-heading`">
        <slot name="heading">{{ label }}</slot>
      </h2>
      <span>{{ options.length }} 种</span>
    </div>
    <div
      class="state-grid"
      :class="{ 'has-single-state': options.length === 1 }"
      role="group"
      :aria-label="label"
      :aria-describedby="describedBy"
    >
      <button
        v-for="(item, index) in options"
        :id="buttonId(index)"
        :key="item.value"
        type="button"
        :value="item.value"
        :disabled="disabled"
        :class="{ active: modelValue === item.value }"
        :aria-pressed="modelValue === item.value"
        :tabindex="
          modelValue === item.value ||
          (!options.some((option) => option.value === modelValue) && index === 0)
            ? 0
            : -1
        "
        @click="emit('update:modelValue', item.value)"
        @keydown="move($event, index)"
      >
        <span
          class="preview-state-check"
          aria-hidden="true"
        >
          <WorkbenchIcon
            v-if="modelValue === item.value"
            name="完成/尺寸=14"
          />
        </span>
        <span>{{ item.label }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.inspector-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wb-spacing-component-sm);
  margin-bottom: var(--wb-spacing-component-sm);
}
.inspector-section-heading h2 {
  margin: 0;
  font-size: var(--wb-font-headline-xs-font-size);
  font-weight: var(--wb-font-headline-xs-font-weight);
}
.inspector-section-heading > span {
  color: var(--wb-color-text-secondary);
  font-size: var(--wb-font-caption-m-font-size);
}
.state-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wb-spacing-component-xs);
  padding: var(--wb-spacing-component-xs);
  background: var(--wb-color-fill-default);
  border-radius: var(--wb-radius-md);
}
.state-grid.has-single-state {
  grid-template-columns: minmax(0, 1fr);
}
.state-grid button {
  display: flex;
  align-items: center;
  gap: var(--wb-spacing-component-sm);
  min-width: 0;
  min-height: var(--wb-spacing-component-xl);
  padding: var(--wb-spacing-component-sm);
  color: var(--wb-color-text-secondary);
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  font-family: inherit;
  font-size: var(--wb-font-caption-m-font-size);
  font-weight: var(--wb-font-caption-m-font-weight);
  line-height: var(--wb-font-caption-m-line-height);
  letter-spacing: var(--wb-font-caption-m-letter-spacing);
  text-align: start;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.state-grid button:hover {
  color: var(--wb-color-text-primary);
  background: var(--wb-color-fill-hover);
}
.state-grid button.active {
  color: var(--wb-color-text-primary);
  background: var(--wb-color-surface-card-default);
  box-shadow: var(--wb-shadow-sm);
}
.state-grid button:focus-visible {
  outline: 2px solid var(--wb-color-border-focus);
  outline-offset: 2px;
}
.preview-state-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 var(--wb-icon-size-16);
  height: var(--wb-icon-size-16);
  color: var(--wb-color-text-primary);
}
</style>
