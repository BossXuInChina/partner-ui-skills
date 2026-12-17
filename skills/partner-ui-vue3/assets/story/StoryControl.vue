<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

defineProps<{ description?: string; steps?: string[]; users?: string[] }>();
const emit = defineEmits<{ (event: 'choose', user: string): void }>();
const root = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const open = ref(false);
const pinned = ref(false);
let timer: number | undefined;

function cancelHover() {
  window.clearTimeout(timer);
  timer = undefined;
}
function enter(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || open.value) return;
  cancelHover();
  timer = window.setTimeout(() => {
    open.value = true;
  }, 1000);
}
function close() {
  cancelHover();
  open.value = pinned.value = false;
}
function toggle() {
  cancelHover();
  pinned.value = !pinned.value;
  open.value = pinned.value;
}
function leave(event: PointerEvent) {
  cancelHover();
  if (
    event.pointerType === 'mouse' &&
    !pinned.value &&
    !root.value?.contains(document.activeElement)
  )
    close();
}
function outside(event: Event) {
  if (!root.value?.contains(event.target as Node)) close();
}
function escape(event: KeyboardEvent) {
  if (!open.value || event.key !== 'Escape') return;
  event.stopPropagation();
  event.preventDefault();
  close();
  nextTick(() => trigger.value?.focus());
}
onMounted(() => {
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('focusin', outside, true);
  document.addEventListener('keydown', escape, true);
});
onBeforeUnmount(() => {
  cancelHover();
  document.removeEventListener('pointerdown', outside, true);
  document.removeEventListener('focusin', outside, true);
  document.removeEventListener('keydown', escape, true);
});
</script>

<template>
  <aside
    ref="root"
    class="story-control"
    @pointerenter="enter"
    @pointerleave="leave"
  >
    <button
      ref="trigger"
      class="story-handle"
      :data-story-users="JSON.stringify(users ?? [])"
      type="button"
      aria-label="故事控制"
      :aria-expanded="open"
      aria-controls="story-panel"
      @click="toggle"
    />
    <section
      v-if="open"
      id="story-panel"
      class="story-panel"
      role="dialog"
      aria-label="故事控制"
    >
      <header>
        <strong>故事控制</strong
        ><button
          type="button"
          @click="
            close();
            trigger?.focus();
          "
        >
          收起
        </button>
      </header>
      <p v-if="description">{{ description }}</p>
      <button v-for="user in users" :key="user" type="button" @click="emit('choose', user); close()">{{ user }}</button>
      <slot />
      <template v-if="steps?.length">
        <h3>演示路线</h3>
        <ol>
          <li
            v-for="(step, index) in steps"
            :key="index"
          >
            {{ step }}
          </li>
        </ol>
      </template>
    </section>
  </aside>
</template>

<style scoped>
.story-control {
  position: fixed;
  inset: 50% auto auto 0;
  transform: translateY(-50%);
  z-index: 1000;
  display: flex;
  align-items: center;
  color: var(--wb-color-text-primary);
  font-size: 14px;
  line-height: 1.6;
}
.story-control button {
  cursor: pointer;
  background: transparent;
  border: 0;
  color: var(--wb-color-text-secondary);
}
.story-handle {
  width: 24px;
  height: 72px;
  padding: 0;
}
.story-handle::before {
  content: '';
  display: block;
  width: 6px;
  height: 48px;
  background: var(--wb-color-text-secondary);
  opacity: 0.45;
  border-radius: 0 4px 4px 0;
}
.story-handle:is(:hover, :focus-visible, [aria-expanded='true'])::before {
  opacity: 1;
}
.story-panel {
  box-sizing: border-box;
  width: min(320px, calc(100vw - 40px));
  max-height: calc(100dvh - 32px);
  overflow: auto;
  padding: 20px;
  background: var(--wb-color-surface-card-default);
  border: 1px solid var(--wb-color-border-separator);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-sm);
}
.story-panel header {
  display: flex;
  justify-content: space-between;
  font-size: 16px;
}
.story-panel p {
  color: var(--wb-color-text-secondary);
  margin: 12px 0;
}
.story-panel h3 {
  font-size: 14px;
  margin: 16px 0 8px;
}
.story-panel ol {
  margin: 0;
  padding-left: 20px;
}
.story-panel li + li {
  margin-top: 8px;
}
</style>
