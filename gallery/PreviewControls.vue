<script setup>
import { computed } from 'vue';
import { WorkbenchIcon } from '@workbench/ui-vue3';
import PreviewJsonControl from './components/PreviewJsonControl.vue';
import PreviewControlLabel from './components/PreviewControlLabel.vue';
import PreviewStatePicker from './PreviewStatePicker.vue';

const props = defineProps({
  scenario: Object,
  state: String,
  values: Object,
  width: Number,
});
const emit = defineEmits(['update:state', 'update:values', 'update:width']);
const widths = [1280, 1024, 768, 480, 390, 320];
const widthOptions = computed(() =>
  props.width !== null && !widths.includes(props.width) ? [...widths, props.width] : widths,
);
const inputId = (control) => `control-${control.id}`;
const descriptionId = (control) => `${inputId(control)}-description`;
function update(control, value) {
  emit('update:values', { ...props.values, [control.id]: value });
}
function updateSelect(control, event) {
  const option = control.options[Number(event.target.value)];
  if (option) update(control, option.value);
}
</script>

<template>
  <div class="inspector-content inspector-ui preview-controls">
    <slot name="guide">
      <PreviewStatePicker
        id="preview-states"
        label="预设状态"
        :options="scenario.states.map((item) => ({ value: item.id, label: item.label }))"
        :model-value="state"
        @update:model-value="emit('update:state', $event)"
      />

      <section class="inspector-section inspector-card preview-controls__parameters" aria-labelledby="preview-props-title">
        <div class="inspector-section-heading">
          <h2 id="preview-props-title">组件属性</h2>
        </div>
        <p v-if="!scenario.controls.length" class="preview-controls-empty">此资产没有可编辑属性。</p>
        <div
          v-for="control in scenario.controls"
          :key="control.id"
          class="preview-control"
        >
          <div :class="control.type === 'boolean' ? 'toggle-row' : 'control-row'">
            <PreviewControlLabel
              :label="control.label"
              :input-id="inputId(control)"
              :description="control.description"
              :description-id="descriptionId(control)"
            />
            <input
              v-if="control.type === 'text'"
              :id="inputId(control)"
              type="search"
              :value="values[control.id]"
              :aria-describedby="descriptionId(control)"
              @input="update(control, $event.target.value)"
            />
            <input
              v-else-if="control.type === 'number'"
              :id="inputId(control)"
              type="number"
              step="any"
              :value="values[control.id]"
              :aria-describedby="descriptionId(control)"
              @input="Number.isFinite($event.target.valueAsNumber) && update(control, $event.target.valueAsNumber)"
            />
            <PreviewJsonControl
              v-else-if="control.type === 'json'"
              :id="inputId(control)"
              :value="values[control.id]"
              :kind="control.kind"
              :required="control.required"
              @update="update(control, $event)"
            />
            <div v-else-if="control.type === 'select'" class="preview-select">
              <select
                :id="inputId(control)"
                :value="control.options.findIndex((option) => Object.is(option.value, values[control.id]))"
                :aria-describedby="descriptionId(control)"
                @change="updateSelect(control, $event)"
              >
                <option :value="-1" disabled>使用组件默认值</option>
                <option v-for="(option, index) in control.options" :key="option.value" :value="index">
                  {{ option.label }}
                </option>
              </select>
              <span aria-hidden="true" class="preview-select-arrow">
                <WorkbenchIcon name="箭头/方向=下箭头_14px" />
              </span>
            </div>
            <input
              v-else-if="control.type === 'boolean'"
              :id="inputId(control)"
              type="checkbox"
              :checked="values[control.id]"
              :aria-describedby="descriptionId(control)"
              @change="update(control, $event.target.checked)"
            />
          </div>
        </div>
      </section>

    </slot>
    <div class="inspector-section preview-width">
      <div class="control-row">
        <label class="preview-control-label" for="control-viewport-width">画布宽度</label>
        <div class="preview-select">
          <select
            id="control-viewport-width"
            :value="width ?? ''"
            @change="emit('update:width', $event.target.value ? Number($event.target.value) : null)"
          >
            <option value="">自适应</option>
            <option v-for="option in widthOptions" :key="option" :value="option">{{ option }}px</option>
          </select>
          <span aria-hidden="true" class="preview-select-arrow">
            <WorkbenchIcon name="箭头/方向=下箭头_14px" />
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.inspector-ui .preview-width .control-row {
  grid-template-columns: minmax(0, 1fr) 104px;
  align-items: center;
}
.preview-controls__parameters .inspector-section-heading {
  margin: 0;
}
</style>
