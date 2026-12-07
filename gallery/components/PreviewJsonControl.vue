<script setup>
import { ref, watch } from 'vue';

const props = defineProps({ id: String, kind: String, required: Boolean, value: null });
const emit = defineEmits(['update']);
const format = (value) => value === undefined ? '' : JSON.stringify(value, null, 2);
const draft = ref(format(props.value));
const error = ref('');
const focused = ref(false);

watch(() => props.value, (value) => {
  if (!focused.value) {
    draft.value = format(value);
    error.value = '';
  }
});

function edit(event) {
  draft.value = event.target.value;
  try {
    const value = draft.value.trim() ? JSON.parse(draft.value) : null;
    const type = Array.isArray(value) ? 'array' : typeof value;
    if (value === null ? props.required : !props.kind.split('|').includes(type))
      throw new Error('type');
    error.value = '';
    emit('update', value);
  } catch {
    error.value = '请填写符合属性类型的 JSON。';
  }
}
</script>

<template>
  <textarea :id="id" class="preview-json-control" rows="3" spellcheck="false"
    :value="draft" :aria-invalid="Boolean(error)" :aria-describedby="error ? id + '-error' : undefined"
    @focus="focused = true" @blur="focused = false" @input="edit"></textarea>
  <small v-if="error" :id="id + '-error'" class="preview-json-error" role="status">{{ error }}</small>
</template>
