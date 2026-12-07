<script setup>
import { computed, ref, watch } from 'vue';
import { WorkbenchIcon } from '@workbench/ui-vue3';
import PreviewJsonControl from './components/PreviewJsonControl.vue';
import PreviewControlLabel from './components/PreviewControlLabel.vue';
import PreviewStatePicker from './PreviewStatePicker.vue';

const props = defineProps({
  scenario: Object,
  state: String,
  values: Object,
  authority: String,
  releaseLabel: { type: String, default: '' },
  showState: { type: Boolean, default: true },
  resetContent: Boolean,
  showReset: { type: Boolean, default: true },
  baselineControls: Array,
  resetLabel: { type: String, default: '重置配置' },
  scopeLabel: { type: String, default: '' },
  allowAdaptiveWidth: Boolean,
  widthPinned: Boolean,
  stateLabel: { type: String, default: '组件状态' },
  environmentGroup: String,
});
const emit = defineEmits(['update:state', 'update:values', 'reset', 'set-width-mode']);
const controls = computed(() => props.scenario.controls ?? []);
const stateControls = computed(() =>
  controls.value.filter((control) => control.presentation === 'state-buttons'),
);
const parameterGroups = computed(() => {
  const groups = new Map();
  for (const control of controls.value.filter((item) => item.presentation !== 'state-buttons')) {
    const group = control.group ?? '';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(control);
  }
  return [...groups].map(([label, items]) => ({ label, items }));
});
const drafts = ref({});
const editingId = ref(null);
const editingStart = ref(null);
const disabled = (control) => control.disabledStates?.includes(props.state) ?? false;
const inputId = (control) => `control-${control.id}`;
const descriptionId = (control) => `${inputId(control)}-description`;
function description(control) {
  return [
    control.description,
    control.target === 'viewport-width' &&
      props.allowAdaptiveWidth &&
      '选择数值按指定像素预览，选择自适应可随画布调整。',
    disabled(control) && '当前状态下不可调整',
  ]
    .filter(Boolean)
    .join(' ');
}
function labelProps(control) {
  return {
    label: control.label,
    inputId: inputId(control),
    description: description(control),
    descriptionId: descriptionId(control),
  };
}
const changed = computed(
  () =>
    props.state !== props.scenario.states[0]?.id ||
    (props.baselineControls ?? controls.value).some(
      (control) => JSON.stringify(props.values[control.id]) !== JSON.stringify(control.default),
    ) ||
    (editingId.value !== null &&
      drafts.value[editingId.value] !== String(props.values[editingId.value])),
);

function syncDrafts() {
  for (const control of controls.value.filter((item) => item.type === 'range')) {
    if (editingId.value !== control.id) drafts.value[control.id] = String(props.values[control.id]);
  }
}
watch(() => props.values, syncDrafts, { deep: true, immediate: true });
watch(
  () => [props.scenario.id, props.state],
  () => {
    editingId.value = null;
    syncDrafts();
  },
);

function update(control, value) {
  if (disabled(control)) return;
  if (props.allowAdaptiveWidth && control.target === 'viewport-width') emit('set-width-mode', true);
  emit('update:values', { ...props.values, [control.id]: value });
}
function updateSelect(control, event) {
  const option = control.options[Number(event.target.value)];
  if (option) update(control, option.value);
}
function normalize(control, value) {
  const step = control.step ?? 1;
  const bounded = Math.min(control.max, Math.max(control.min, value));
  const stepped = control.min + Math.round((bounded - control.min) / step) * step;
  // Remove floating-point noise without assuming integer-only controls.
  return Number(Math.min(control.max, Math.max(control.min, stepped)).toFixed(10));
}
function setRange(control, value) {
  const number = Number(value);
  if (!Number.isFinite(number) || disabled(control)) return;
  const normalized = normalize(control, number);
  drafts.value[control.id] = String(normalized);
  update(control, normalized);
}
function startNumber(control) {
  editingId.value = control.id;
  editingStart.value = props.values[control.id];
}
function editNumber(control, event) {
  if (disabled(control)) return;
  if (editingId.value !== control.id) startNumber(control);
  const draft = event.target.value;
  drafts.value[control.id] = draft;
  const number = Number(draft);
  // A partial or out-of-range edit remains in the field until commit.
  if (draft.trim() && Number.isFinite(number) && number === normalize(control, number))
    update(control, number);
}
function commitNumber(control) {
  const draft = drafts.value[control.id];
  const number = draft?.trim() ? Number(draft) : NaN;
  const value = Number.isFinite(number) ? normalize(control, number) : props.values[control.id];
  drafts.value[control.id] = String(value);
  if (!Object.is(value, props.values[control.id])) update(control, value);
  editingStart.value = value;
}
function blurNumber(control) {
  commitNumber(control);
  editingId.value = null;
}
function cancelNumber(control) {
  const value = editingStart.value ?? props.values[control.id];
  drafts.value[control.id] = String(value);
  update(control, value);
}
function reset() {
  editingId.value = null;
  emit('reset');
}
</script>

<template>
  <div class="inspector-content inspector-ui preview-controls">
    <p
      v-if="scopeLabel"
      class="preview-control-description"
      role="status"
    >
      {{ scopeLabel }}
    </p>
    <template v-for="group in parameterGroups" :key="group.label">
    <section
      class="inspector-section inspector-card preview-controls__parameters"
      :aria-label="group.label || '预览参数'"
    >
      <h3
        v-if="group.label"
        class="preview-control-group"
      >
        {{ group.label }}
      </h3>
      <div
        v-for="control in group.items"
        :key="control.id"
        class="preview-control"
        :class="{ 'is-disabled': disabled(control) }"
      >
        <div v-if="control.presentation === 'segments'" class="control-row">
          <PreviewControlLabel :label="control.label" />
          <div class="inspector-tabs preview-control-segments" role="group" :aria-label="control.label">
            <button v-for="option in control.options" :key="option.value" type="button"
              :class="{ active: values[control.id] === option.value }"
              :aria-pressed="values[control.id] === option.value"
              @click="update(control, option.value)">{{ option.label }}</button>
          </div>
        </div>
        <div
          v-else-if="control.type !== 'range'"
          :class="['boolean', 'color'].includes(control.type) ? 'toggle-row' : 'control-row'"
        >
          <PreviewControlLabel v-bind="labelProps(control)" />
          <input
            v-if="control.type === 'text' || control.type === 'color'"
            :id="inputId(control)"
            :type="control.type === 'text' ? 'search' : 'color'"
            :value="values[control.id]"
            :disabled="disabled(control)"
            :aria-describedby="description(control) ? descriptionId(control) : undefined"
            @input="update(control, $event.target.value)"
          />
          <input
            v-else-if="control.type === 'number'"
            :id="inputId(control)"
            type="number"
            step="any"
            :value="values[control.id]"
            :disabled="disabled(control)"
            :aria-describedby="description(control) ? descriptionId(control) : undefined"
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
          <div
            v-else-if="control.type === 'select'"
            class="preview-select"
          >
            <select
              :id="inputId(control)"
              :value="control.options.findIndex((option) => Object.is(option.value, values[control.id]))"
              :disabled="disabled(control)"
              :aria-describedby="description(control) ? descriptionId(control) : undefined"
              @change="updateSelect(control, $event)"
            >
              <option :value="-1" disabled>使用组件默认值</option>
              <option
                v-for="(option, index) in control.options"
                :key="option.value"
                :value="index"
              >
                {{ option.label }}
              </option>
            </select>
            <span
              aria-hidden="true"
              class="preview-select-arrow"
            >
              <WorkbenchIcon name="箭头/方向=下箭头_14px" />
            </span>
          </div>
          <input
            v-else-if="control.type === 'boolean'"
            :id="inputId(control)"
            type="checkbox"
            :checked="values[control.id]"
            :disabled="disabled(control)"
            :aria-describedby="description(control) ? descriptionId(control) : undefined"
            @change="update(control, $event.target.checked)"
          />
        </div>
        <template v-else>
          <div class="tuning-control">
            <div class="tuning-control-heading">
              <PreviewControlLabel v-bind="labelProps(control)" />
              <span class="number-field control-range-number">
                <input
                  type="number"
                  :aria-label="`${control.label}数值`"
                  :min="control.min"
                  :max="control.max"
                  :step="control.step ?? 1"
                  :value="drafts[control.id]"
                  :disabled="disabled(control)"
                  :aria-describedby="
                    [description(control) && descriptionId(control), `${inputId(control)}-bounds`]
                      .filter(Boolean)
                      .join(' ')
                  "
                  @focus="startNumber(control)"
                  @input="editNumber(control, $event)"
                  @blur="blurNumber(control)"
                  @keydown.enter.prevent="commitNumber(control)"
                  @keydown.esc.prevent.stop="cancelNumber(control)"
                />
                <small
                  v-if="control.unit"
                  aria-hidden="true"
                  >{{ control.unit }}</small
                >
              </span>
            </div>
            <p
              :id="`${inputId(control)}-bounds`"
              class="preview-control-description preview-control-bounds"
            >
              范围 {{ control.min }}–{{ control.max }}{{ control.unit ?? '' }}
            </p>
            <input
              :id="inputId(control)"
              type="range"
              :aria-label="control.label"
              :aria-describedby="
                [description(control) && descriptionId(control), `${inputId(control)}-bounds`]
                  .filter(Boolean)
                  .join(' ')
              "
              :aria-valuetext="`${values[control.id]}${control.unit ?? ''}`"
              :min="control.min"
              :max="control.max"
              :step="control.step ?? 1"
              :value="values[control.id]"
              :disabled="disabled(control)"
              @input="setRange(control, $event.target.value)"
            />
            <div
              v-if="
                control.marks?.length || (allowAdaptiveWidth && control.target === 'viewport-width')
              "
              class="control-range-marks"
              role="group"
              :aria-label="`${control.label}快捷值`"
            >
              <button
                v-if="allowAdaptiveWidth && control.target === 'viewport-width'"
                type="button"
                :class="{ active: !widthPinned }"
                :aria-pressed="!widthPinned"
                :disabled="disabled(control)"
                @click="emit('set-width-mode', false)"
              >
                自适应
              </button>
              <button
                v-for="mark in control.marks"
                :key="mark"
                type="button"
                :class="{
                  active:
                    values[control.id] === mark &&
                    (!allowAdaptiveWidth || control.target !== 'viewport-width' || widthPinned),
                }"
                :aria-pressed="
                  values[control.id] === mark &&
                  (!allowAdaptiveWidth || control.target !== 'viewport-width' || widthPinned)
                "
                :disabled="disabled(control)"
                @click="setRange(control, mark)"
              >
                {{ mark }}
              </button>
            </div>
          </div>
        </template>
      </div>
    </section>
    <template v-if="group.label === environmentGroup">
    <PreviewStatePicker
      v-if="showState"
      id="preview-states"
      :label="stateLabel"
      :options="scenario.states.map((item) => ({ value: item.id, label: item.label }))"
      :model-value="state"
      @update:model-value="emit('update:state', $event)"
    />
    <template
      v-for="control in stateControls"
      :key="control.id"
    >
      <PreviewStatePicker
        v-if="control.options.length > 1"
        :id="inputId(control)"
        :label="control.label"
        :options="control.options"
        :model-value="values[control.id]"
        :disabled="disabled(control)"
        :described-by="control.description ? descriptionId(control) : undefined"
        @update:model-value="update(control, $event)"
      >
        <template #heading>
          <PreviewControlLabel
            :label="control.label"
            :description="description(control)"
            :description-id="descriptionId(control)"
          />
        </template>
      </PreviewStatePicker>
    </template>

    </template>
    </template>
    <div
      v-if="showReset"
      class="preview-controls__actions"
    >
      <button
        class="preview-controls-reset inspector-action inspector-action--text"
        type="button"
        :disabled="!resetContent && !changed"
        @click="reset"
      >
        {{ resetLabel }}
      </button>
    </div>

    <details class="preview-contract inspector-disclosure">
      <summary>
        <span class="inspector-disclosure-label"
          >预览说明 <small>{{ releaseLabel || `${authority ?? ''} · 仅限原型` }}</small></span
        >
      </summary>
      <p>切换预设会加载该预设的组件参数。画布、主题和取值方案可以独立调整。</p>
    </details>
    <slot v-if="$slots.default" />
  </div>
</template>

<style scoped>
.preview-control-group {
  margin: 0;
  color: var(--wb-color-text-primary);
  font-size: var(--wb-font-headline-xs-font-size);
  font-weight: var(--wb-font-headline-xs-font-weight);
  line-height: var(--wb-font-headline-xs-line-height);
  letter-spacing: var(--wb-font-headline-xs-letter-spacing);
}
</style>
