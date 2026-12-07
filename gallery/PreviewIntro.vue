<script setup>
defineProps({
  title: { type: String, required: true },
  authorityLabel: String,
  authorityTone: { type: String, validator: (tone) => ['approved', 'draft'].includes(tone) },
  scopeLabel: String,
  description: { type: String, required: true },
});
</script>
<template>
  <header
    class="preview-intro"
    data-preview-intro
  >
    <div class="intro-heading">
      <h1>{{ title }}</h1>
      <span
        v-if="authorityLabel"
        class="intro-badges"
      >
        <span
          class="authority-badge"
          :class="`is-${authorityTone}`"
          >{{ authorityLabel }}</span
        >
        <span
          v-if="scopeLabel"
          class="scope-badge"
          >{{ scopeLabel }}</span
        >
      </span>
    </div>
    <p>{{ description }}</p>
  </header>
</template>
<style scoped>
.preview-intro {
  display: grid;
  gap: var(--wb-spacing-component-sm);
  padding-bottom: var(--wb-spacing-layout-container-block);
  margin-bottom: var(--wb-spacing-layout-section-gap);
  border-bottom: 1px solid var(--wb-color-border-separator);
}
.intro-heading,
.intro-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wb-spacing-component-sm);
}
.intro-heading {
  column-gap: var(--wb-spacing-component-md);
}
.intro-badges > span {
  padding: var(--wb-spacing-component-xs) var(--wb-spacing-component-sm);
  border-radius: var(--wb-radius-full);
  font-size: var(--wb-font-caption-m-font-size);
  font-weight: var(--wb-font-caption-m-font-weight);
  letter-spacing: var(--wb-font-caption-m-letter-spacing);
  line-height: var(--wb-font-caption-m-line-height);
}
.is-approved {
  color: var(--wb-color-success);
  background: var(--wb-color-success-primary-subtle);
}
.is-draft {
  color: var(--wb-color-alert);
  background: var(--wb-color-alert-subtle);
}
.scope-badge {
  color: var(--wb-color-text-secondary);
  background: var(--wb-color-fill-hover);
  border: 1px solid var(--wb-color-border-separator);
}
h1,
p {
  margin: 0;
  overflow-wrap: anywhere;
}
h1 {
  color: var(--wb-color-text-primary);
  font-size: var(--wb-font-headline-xxl-font-size);
  font-weight: var(--wb-font-headline-xxl-font-weight);
  line-height: var(--wb-font-headline-xxl-line-height);
  letter-spacing: var(--wb-font-headline-xxl-letter-spacing);
}
p {
  color: var(--wb-color-text-secondary);
  font-size: var(--wb-font-body-m-font-size);
  font-weight: var(--wb-font-body-m-font-weight);
  line-height: var(--wb-font-body-m-line-height);
  letter-spacing: var(--wb-font-body-m-letter-spacing);
}
</style>
