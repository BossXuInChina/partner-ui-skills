<script setup lang="ts">
import { computed } from 'vue';
import { useMessageContent, type BubbleContentRendererProps } from '@opentiny/tiny-robot';
import { isInsightExtensionPart } from './types';
import { text } from './locale';

const props = defineProps<BubbleContentRendererProps>();
const { content } = useMessageContent(props);
const part = computed(() => (isInsightExtensionPart(content.value) ? content.value : null));
</script>

<template>
  <section
    v-if="part"
    class="business-insight"
    :aria-label="part.title"
  >
    <h3>{{ part.title }}</h3>
    <ul>
      <li
        v-for="(item, index) in part.items"
        :key="index"
      >
        {{ item }}
      </li>
    </ul>
  </section>
  <p
    v-else
    role="status"
  >
    {{ text.unsupported }}
  </p>
</template>

<style scoped>
.business-insight {
  padding: var(--wb-spacing-component-md);
  border-radius: var(--wb-radius-md);
  background: var(--wb-color-surface-container);
  color: var(--wb-color-text-primary);
  font-size: var(--wb-font-body-m-font-size);
  line-height: var(--wb-font-body-m-line-height);
}
.business-insight h3 {
  margin: 0;
  font-size: var(--wb-font-headline-s-font-size);
  font-weight: var(--wb-font-headline-s-font-weight);
  line-height: var(--wb-font-headline-s-line-height);
}
.business-insight ul {
  margin-block: var(--wb-spacing-component-xs) 0;
  padding-inline-start: var(--wb-spacing-component-xl);
}
</style>
