<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import { WorkbenchFooter, WorkbenchScrollbar, WorkbenchTopNav } from '@workbench/ui-vue3';

interface NavItem {
  value: string;
  label: string;
  href?: string;
}
interface NavAction {
  type: string;
  label?: string;
  href?: string;
  badge?: number;
  initial?: string;
  disabled?: boolean;
}
withDefaults(
  defineProps<{
    tabs?: NavItem[];
    sites?: NavItem[];
    activeTab?: string;
    languages?: NavItem[];
    actions?: NavAction[] | null;
    scrollLabel?: string;
    wide?: boolean;
    showFooter?: boolean;
  }>(),
  {
    tabs: () => [],
    sites: () => [],
    activeTab: '',
    languages: undefined,
    actions: undefined,
    scrollLabel: '页面内容滚动区域',
    wide: false,
    showFooter: true,
  },
);
const emit = defineEmits<{ 'update:active-tab': [value: string] }>();
const shellRef = ref<HTMLElement | null>(null);
const scrollRef = ref<InstanceType<typeof WorkbenchScrollbar> | null>(null);
const documentRef = ref<HTMLElement | null>(null);
const footerRef = ref<HTMLElement | null>(null);
const viewportHeight = ref(0);
const trackInsets = ref({ blockEnd: 0, blockEndReserve: 0, inlineEnd: 0 });
const sidebarOpen = ref(false);
const viewportHeightPx = computed(() =>
  viewportHeight.value ? `${viewportHeight.value}px` : undefined,
);
const hostStyleVar = computed(() => ({
  '--partner-host-content-height': viewportHeight.value
    ? `${Math.max(0, viewportHeight.value - trackInsets.value.blockEndReserve)}px`
    : undefined,
  '--partner-host-flow-window-height': viewportHeightPx.value,
  '--partner-host-flow-trailing-space': `${sidebarOpen.value ? trackInsets.value.blockEndReserve : 0}px`,
}));

function scrollToTop() {
  scrollRef.value?.viewport?.scrollTo({ top: 0 });
}
provide('partner-ui-workbench-host', { scrollToTop });

const sidebarSelector =
  '[data-assistant-window][data-window-mode="sidebar"][aria-hidden="false"]:not([data-fullscreen="true"])';
let viewport: HTMLElement | null | undefined;
let sidebar: HTMLElement | null = null;
let resizeObserver: ResizeObserver | undefined;
let mutationObserver: MutationObserver | undefined;
let frame = 0;

function measure() {
  frame = 0;
  if (!viewport || !shellRef.value) return;
  const area = viewport.getBoundingClientRect();
  const footer = footerRef.value?.getBoundingClientRect();
  const sidebarBounds = sidebar?.getBoundingClientRect();
  viewportHeight.value = viewport.clientHeight;
  sidebarOpen.value = Boolean(sidebarBounds?.width && sidebarBounds.height);
  const blockEnd = footer
    ? Math.max(0, Math.min(area.bottom, footer.bottom) - Math.max(area.top, footer.top))
    : 0;
  const blockEndReserve = footerRef.value?.offsetHeight ?? 0;
  // Use its laid-out size so the track is aligned even during the entrance transform.
  const inlineEnd = sidebarBounds?.height ? Math.min(area.width, sidebarBounds.width) : 0;
  const previous = trackInsets.value;
  if (
    previous.blockEnd !== blockEnd ||
    previous.blockEndReserve !== blockEndReserve ||
    previous.inlineEnd !== inlineEnd
  ) {
    trackInsets.value = { blockEnd, blockEndReserve, inlineEnd };
  }
}
function scheduleMeasure() {
  if (!frame) frame = requestAnimationFrame(measure);
}
function observeSidebar() {
  const next = documentRef.value?.querySelector<HTMLElement>(sidebarSelector) ?? null;
  if (sidebar === next) return;
  if (sidebar) resizeObserver?.unobserve(sidebar);
  sidebar = next;
  if (sidebar) resizeObserver?.observe(sidebar);
  scheduleMeasure();
}

watch(
  footerRef,
  (footer, previous) => {
    if (previous) resizeObserver?.unobserve(previous);
    if (footer) resizeObserver?.observe(footer);
    scheduleMeasure();
  },
  { flush: 'post' },
);

onMounted(() => {
  viewport = scrollRef.value?.viewport;
  viewport?.addEventListener('scroll', scheduleMeasure, { passive: true });
  resizeObserver = new ResizeObserver(scheduleMeasure);
  for (const element of [viewport, documentRef.value, footerRef.value]) {
    if (element) resizeObserver.observe(element);
  }
  mutationObserver = new MutationObserver(observeSidebar);
  if (documentRef.value) {
    mutationObserver.observe(documentRef.value, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-window-mode', 'data-fullscreen', 'aria-hidden'],
    });
  }
  observeSidebar();
  scheduleMeasure();
});

onBeforeUnmount(() => {
  viewport?.removeEventListener('scroll', scheduleMeasure);
  resizeObserver?.disconnect();
  mutationObserver?.disconnect();
  cancelAnimationFrame(frame);
});
</script>

<template>
  <div
    ref="shellRef"
    class="pui-host-shell"
    :style="hostStyleVar"
  >
    <div class="pui-host-navigation">
      <WorkbenchTopNav
        brand-title="PWP伙伴工作台"
        alignment="edges"
        :show-site-switcher="false"
        :tabs="tabs"
        :sites="sites"
        :languages="languages"
        :actions="actions"
        :active-tab="activeTab"
        @update:active-tab="
          (value) => typeof value === 'string' && emit('update:active-tab', value)
        "
      />
    </div>
    <WorkbenchScrollbar
      ref="scrollRef"
      class="pui-host-scroll"
      axis="vertical"
      size="default"
      :label="scrollLabel"
      :track-insets="trackInsets"
    >
      <div
        ref="documentRef"
        class="pui-host-document"
        :style="{ minHeight: viewportHeightPx }"
      >
        <main
          class="pui-host-main"
          :class="{ 'is-wide': wide }"
        >
          <slot />
        </main>
        <div
          v-if="showFooter"
          ref="footerRef"
          class="pui-host-footer"
        >
          <WorkbenchFooter :registration="{ id: 'registration', label: '' }" />
        </div>
      </div>
    </WorkbenchScrollbar>
  </div>
</template>

<style scoped>
.pui-host-shell {
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
  background: var(--wb-color-surface-page);
}
.pui-host-navigation {
  flex: none;
  position: relative;
  z-index: 20;
}
.pui-host-scroll {
  flex: 1;
  min-height: 0;
  width: 100%;
}
.pui-host-document {
  display: flex;
  flex-direction: column;
}
.pui-host-main {
  flex: 1;
  width: 100%;
  min-width: 0;
  max-width: calc(var(--wb-layout-grid-max-width) + 2 * var(--wb-layout-grid-safe-edge));
  margin-inline: auto;
  padding: var(--wb-spacing-component-lg) var(--wb-layout-grid-safe-edge);
}
.pui-host-main.is-wide {
  max-width: none;
  padding: 0;
}
.pui-host-footer {
  flex: none;
  position: relative;
  z-index: 1;
}
</style>
