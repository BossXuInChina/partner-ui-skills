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
