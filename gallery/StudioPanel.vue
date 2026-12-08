<script setup>
import StudioPanelToggle from './StudioPanelToggle.vue';

defineProps({ id: String, side: { type: String, default: 'left' }, label: String });
defineEmits(['collapse']);
</script>

<template>
  <aside :id="id" class="studio-panel"
    :class="{ 'has-footer': Boolean($slots.footer), 'has-tools': Boolean($slots.tools) }">
    <header class="studio-panel-header">
      <slot name="header" />
      <StudioPanelToggle expanded :side="side" :label="label" :controls="id" @toggle="$emit('collapse')" />
    </header>
    <div v-if="$slots.tools" class="studio-panel-tools"><slot name="tools" /></div>
    <div class="studio-panel-body"><slot /></div>
    <footer v-if="$slots.footer" class="studio-panel-footer"><slot name="footer" /></footer>
  </aside>
</template>
