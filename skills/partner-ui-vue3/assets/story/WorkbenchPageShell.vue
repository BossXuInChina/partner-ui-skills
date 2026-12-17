<script setup lang="ts">
import { WorkbenchBreadcrumb, WorkbenchFooter, WorkbenchTopNav } from '@workbench/ui-vue3';
withDefaults(defineProps<{ ready?: boolean; tabs: { value: string; label: string }[]; activeTab: string; title: string }>(), { ready: true });
defineEmits<{ (event: 'update:activeTab', value: string): void }>();
</script>

<template>
  <div class="feature-page" data-workbench-shell :data-template-ready="ready === false ? 'false' : 'true'">
    <WorkbenchTopNav
      brand-title="PWP伙伴工作台"
      :tabs="tabs"
      :active-tab="activeTab"
      @update:active-tab="$emit('update:activeTab', String($event))"
    />
    <main class="feature-container feature-section shell-content">
      <WorkbenchBreadcrumb :items="[{ id: 'home', label: 'PWP伙伴工作台' }, { id: activeTab, label: title }]" />
      <div class="feature-row feature-between">
        <h1>{{ title }}</h1>
        <slot name="actions" />
      </div>
      <slot />
    </main>
    <slot name="overlay" />
    <WorkbenchFooter />
  </div>
</template>

<style scoped>
.shell-content {
  padding-block: var(--wb-spacing-layout-section-gap) var(--wb-spacing-layout-section-gap-large);
}
h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--wb-color-text-primary);
}
</style>
