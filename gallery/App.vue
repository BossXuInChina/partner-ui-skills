<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { WorkbenchButton, WorkbenchIcon, WorkbenchLink } from '@workbench/ui-vue3';
import AssetDocumentation from './AssetDocumentation.vue';
import PreviewControls from './PreviewControls.vue';
import PreviewFrame from './PreviewFrame.vue';
import PreviewIntro from './PreviewIntro.vue';
import StudioPanel from './StudioPanel.vue';
import StudioPanelToggle from './StudioPanelToggle.vue';
import { assetById, assetCategory, assetGroups, assetTitle, matchesAsset, packageOf, packages, views, sampleViews } from './catalog.js';
import {
  configuredProps, inspectorScenario,
  overlayIds, propSpecs, readConfig, statesFor, validProp, writeConfig,
} from './configuration.js';
import { portableCode } from './portable-code.js';

const FoundationView = defineAsyncComponent(() => import('./FoundationView.vue').then(({ default: view }) => view));
const workspaces = [
  { id: 'foundation', label: '基础', icon: '文件/尺寸=16' },
  { id: 'assets', label: '资产', icon: '图层/尺寸=16' },
];
const url = new URL(location.href);
const offline = typeof window.__PUI_STUDIO_FRAME__ === 'function';
const selected = ref(readConfig(url));
const mode = ref(url.searchParams.get('mode') === 'foundation' ? 'foundation' : 'assets');
const foundationSection = ref(url.searchParams.get('section') ?? 'colors');
const foundationKey = ref(url.searchParams.get('token') ?? '');
const foundationSearch = ref('');
const revision = ref(0);
const asset = computed(() => assetById(selected.value.id));
const pkg = computed(() => packageOf(asset.value));
const overlayPreview = computed(() => selected.value.view === 'preview' && overlayIds.has(asset.value.id));
const renderView = computed(() => ['preview', 'variants'].includes(selected.value.view));
const frameConfig = computed(() => ({ ...selected.value, revision: revision.value }));

const compact = matchMedia('(max-width: 1079px)');
const narrow = matchMedia('(max-width: 740px)');
const compactShell = ref(compact.matches);
const narrowShell = ref(narrow.matches);
const libraryCollapsed = ref(narrow.matches);
const inspectorCollapsed = ref(compact.matches);

const assetSubtitle = (entry) => entry.sample ? entry.sample + '.vue' : entry.publicImport.exportName;
const category = ref(asset.value.sample ? 'recipe' : 'all');
const search = ref('');
const collapsedGroups = ref(new Set());
const lastAsset = new Map([[pkg.value.id, asset.value.id]]);
const searched = computed(() => pkg.value.assets.filter((entry) => matchesAsset(entry, search.value)));
const groups = computed(() => assetGroups(pkg.value,
  searched.value.filter((entry) => category.value === 'all' || assetCategory(pkg.value, entry) === category.value)));
const categoryCount = (id) => searched.value.filter((entry) => id === 'all' || assetCategory(pkg.value, entry) === id).length;
const groupExpanded = (id) => Boolean(search.value.trim()) || !collapsedGroups.value.has(id);
function toggleGroup(id) {
  if (collapsedGroups.value.has(id)) collapsedGroups.value.delete(id);
  else collapsedGroups.value.add(id);
}

const status = ref('loading');
const libraryToggle = () => {
  if (libraryCollapsed.value && narrowShell.value) inspectorCollapsed.value = true;
  libraryCollapsed.value = !libraryCollapsed.value;
};
const inspectorToggle = () => {
  if (inspectorCollapsed.value && narrowShell.value) libraryCollapsed.value = true;
  inspectorCollapsed.value = !inspectorCollapsed.value;
};
function revealFoundationInspector() {
  if (narrowShell.value) libraryCollapsed.value = true;
  inspectorCollapsed.value = false;
}
function setMode(next) {
  if (next === mode.value) return;
  if (next === 'assets') status.value = 'loading';
  mode.value = next;
}

function updateConfig(update) {
  selected.value = { ...selected.value, ...update };
}
function setAsset(entry, packageChanged = false) {
  if (entry.id !== selected.value.id) {
    const state = statesFor(entry)[0].id;
    const next = { id: entry.id, state, props: configuredProps(entry, state), view: 'preview' };
    if (packageChanged) next.valueProfile = packageOf(entry).id === 'portal' ? 'portal' : 'workbench';
    updateConfig(next);
    lastAsset.set(packageOf(entry).id, entry.id);
    status.value = 'loading';
    revision.value += 1;
  }
  if (!packageChanged && narrowShell.value) libraryCollapsed.value = true;
}
function selectCategory(id) {
  category.value = id;
  if (pkg.value.id !== 'portal' || id === 'all' || asset.value.kind === id) return;
  const first = groups.value[0]?.assets[0];
  if (first) setAsset(first);
}
function switchPackage(next) {
  if (next.id === pkg.value.id) return;
  search.value = '';
  foundationSearch.value = '';
  foundationKey.value = '';
  category.value = 'all';
  collapsedGroups.value = new Set();
  setAsset(assetById(lastAsset.get(next.id) ?? next.first), true);
}
async function movePackage(event, index) {
  const direction = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 };
  if (!(event.key in direction) && !['Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const target = event.key === 'Home' ? 0 : event.key === 'End' ? packages.length - 1
    : (index + direction[event.key] + packages.length) % packages.length;
  const next = packages[target];
  switchPackage(next);
  await nextTick();
  document.getElementById('consumer-package-' + next.id)?.focus();
}
const activeViews = computed(() => asset.value.sample ? sampleViews : views);
async function moveView(event, index) {
  const views = activeViews.value;
  const direction = { ArrowLeft: -1, ArrowRight: 1 };
  if (!(event.key in direction) && !['Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const target = event.key === 'Home' ? 0 : event.key === 'End' ? views.length - 1
    : (index + direction[event.key] + views.length) % views.length;
  const view = views[target].id;
  updateConfig({ view });
  await nextTick();
  document.getElementById('preview-tab-' + view)?.focus();
}

const scenario = computed(() => inspectorScenario(asset.value, selected.value.state));
function updateControls(values) {
  const specs = propSpecs(asset.value);
  updateConfig({
    props: Object.fromEntries(Object.entries(values).filter(([name, value]) =>
      Object.hasOwn(specs, name) && validProp(specs[name], value))),
  });
}
function selectState(state) {
  updateConfig({ state, props: configuredProps(asset.value, state) });
  revision.value += 1;
}
function reset() {
  const state = statesFor(asset.value)[0].id;
  updateConfig({ state, props: configuredProps(asset.value, state), width: null });
  revision.value += 1;
}
function rendererProp({ id, revision: renderedRevision, name, value }) {
  if (selected.value.id !== id || revision.value !== renderedRevision ||
    !validProp(propSpecs(asset.value)[name], value)) return;
  updateConfig({ props: { ...selected.value.props, [name]: value } });
}
function rendererStatus({ id, revision: renderedRevision }) {
  if (selected.value.id === id && revision.value === renderedRevision) status.value = 'ready';
}

const code = computed(() => asset.value.sample ? asset.value.exampleCode : portableCode(asset.value, selected.value.props, selected.value.valueProfile));
const copyState = ref('');
const copyLabel = computed(() => copyState.value === 'code' ? '已复制' : asset.value.sample ? '复制样板源码' : '复制导入代码');
let copyTimer;

async function copy(kind, value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const currentFocus = document.activeElement;
    const element = document.createElement('textarea');
    element.className = 'sr-only';
    element.value = value;
    document.body.append(element);
    element.select();
    const copied = document.execCommand('copy');
    element.remove();
    currentFocus?.focus();
    if (!copied) {
      copyState.value = 'failed';
      return;
    }
  }
  copyState.value = kind;
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => (copyState.value = ''), 1600);
}
function studioUrl() {
  const address = writeConfig(new URL(location.href), selected.value);
  const query = address.searchParams;
  for (const name of ['mode', 'section', 'token']) query.delete(name);
  if (mode.value === 'foundation') {
    query.set('mode', mode.value);
    query.set('section', foundationSection.value);
    if (foundationKey.value) query.set('token', foundationKey.value);
  }
  return address;
}
function copyLink() {
  copy('link', studioUrl().href);
}

const pageUrl = computed(() => {
  const page = writeConfig(new URL('./renderer.html', url), { ...selected.value, view: 'preview' });
  page.searchParams.set('standalone', '1');
  return page.href;
});
const fullConfig = ref(null);
const fullDialog = ref(null);
const returnButton = ref(null);
let fullTrigger;

async function openFullStage(event) {
  fullTrigger = event?.currentTarget ?? document.activeElement;
  fullConfig.value = { ...frameConfig.value, view: 'preview', fullscreen: true };
  await nextTick();
  fullDialog.value?.showModal();
  returnButton.value?.focus();
}
function closeFullStage() {
  fullDialog.value?.close();
  fullConfig.value = null;
  fullTrigger?.focus();
}

const drawerOpen = computed(() => compactShell.value && !inspectorCollapsed.value || narrowShell.value && !libraryCollapsed.value);
function closeDrawer() {
  if (compactShell.value && !inspectorCollapsed.value) inspectorToggle();
  else if (narrowShell.value && !libraryCollapsed.value) libraryToggle();
}
function onMediaChange() {
  if (compact.matches !== compactShell.value) inspectorCollapsed.value = compact.matches;
  if (narrow.matches !== narrowShell.value) libraryCollapsed.value = narrow.matches;
  compactShell.value = compact.matches;
  narrowShell.value = narrow.matches;
}
function onKeydown(event) {
  const field = document.querySelector('.library-panel input[type="search"]');
  if (event.key === 'Escape' && !fullConfig.value) {
    if (drawerOpen.value) closeDrawer();
    else if (document.activeElement === field)
      (mode.value === 'foundation' ? foundationSearch : search).value = '';
  } else if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
    !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    if (libraryCollapsed.value) libraryToggle();
    nextTick(() => field?.focus());
  }
}

watch(() => selected.value.theme, (theme) => {
  const { dataset } = document.documentElement;
  dataset.theme = theme;
  dataset.wbTheme = theme;
}, { immediate: true });
watch([selected, mode, foundationSection, foundationKey], () => {
  // Share the current configuration while keeping packaged/file hosts usable when
  // their embedding context disallows replacing browser history.
  try { history.replaceState(null, '', studioUrl()); } catch { /* Embedded viewer */ }
}, { immediate: true });
watch(() => asset.value.id, () => {
  document.querySelector('#asset-inspector .studio-panel-body')?.scrollTo(0, 0);
}, { flush: 'post' });

onMounted(() => {
  compact.addEventListener('change', onMediaChange);
  narrow.addEventListener('change', onMediaChange);
  window.addEventListener('keydown', onKeydown);
  if (offline && mode.value === 'assets' && url.searchParams.get('standalone') === '1') openFullStage();
});
onBeforeUnmount(() => {
  compact.removeEventListener('change', onMediaChange);
  narrow.removeEventListener('change', onMediaChange);
  window.removeEventListener('keydown', onKeydown);
  clearTimeout(copyTimer);
});
</script>

<template>
  <div class="studio-shell" :class="{
    'compact-shell': compactShell, 'narrow-shell': narrowShell,
    'library-collapsed': libraryCollapsed, 'inspector-collapsed': inspectorCollapsed,
  }" data-library-mode="release" :data-library-version="pkg.version" :data-package="pkg.id" :data-workspace="mode">
    <aside class="primary-rail" aria-label="伙伴 UI 消费包">
      <span class="brand-mark" :title="pkg.title">{{ pkg.mark }}</span>
      <div class="package-switcher" role="radiogroup" aria-label="切换消费包">
        <button v-for="(item, index) in packages" :id="'consumer-package-' + item.id" :key="item.id"
          type="button" role="radio" :aria-checked="pkg.id === item.id" :tabindex="pkg.id === item.id ? 0 : -1"
          :title="`${item.title} · ${item.name}@${item.version}`" @click="switchPackage(item)"
          @keydown="movePackage($event, index)">{{ item.short }}</button>
      </div>
      <div class="rail-divider" aria-hidden="true"></div>
      <nav class="workspace-switcher" aria-label="设计工作区">
        <button v-for="item in workspaces" :key="item.id" type="button"
          :class="{ active: mode === item.id }" :aria-current="mode === item.id ? 'page' : undefined"
          @click="setMode(item.id)">
          <WorkbenchIcon :name="item.icon" :size="16" />{{ item.label }}
        </button>
      </nav>
      <div class="rail-tools">
        <button class="icon-button" type="button" data-value-profile-toggle :data-value-profile="selected.valueProfile"
          :aria-label="`预览取值：${selected.valueProfile === 'portal' ? 'Portal' : 'Workbench'}。点击切换`"
          :title="`取值：${selected.valueProfile === 'portal' ? 'Portal' : 'Workbench'}`"
          @click="updateConfig({ valueProfile: selected.valueProfile === 'portal' ? 'workbench' : 'portal' })">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-4-4" /><path d="M20 15H4l4 4" /></svg>
        </button>
        <button class="icon-button" type="button"
          :aria-label="selected.theme === 'light' ? '切换到深色主题' : '切换到浅色主题'"
          :title="selected.theme === 'light' ? '切换到深色主题' : '切换到浅色主题'"
          @click="updateConfig({ theme: selected.theme === 'light' ? 'dark' : 'light' })">
          <WorkbenchIcon :name="`夜间模式/尺寸=16,面性=${selected.theme === 'light' ? 'off' : 'on'}`" :size="16" />
        </button>
        <button class="icon-button" type="button" :aria-label="copyState === 'link' ? '已复制链接' : '复制链接'"
          :title="copyState === 'link' ? '已复制链接' : '复制链接'" @click="copyLink">
          <WorkbenchIcon :name="copyState === 'link' ? '/ic_public_checkmark_line' : '/ic_public_link_line#2:201'" :size="16" />
        </button>
        <span class="pass-indicator" role="img" aria-label="正式消费包" title="正式消费包" />
        <span class="rail-release" data-studio-release :title="`${pkg.name}@${pkg.version}`">v{{ pkg.version }}</span>
      </div>
    </aside>
    <div v-if="drawerOpen" class="studio-drawer-backdrop" aria-hidden="true" @click="closeDrawer"></div>

    <FoundationView v-if="mode === 'foundation'" :pkg="pkg" :theme="selected.theme"
      :library-collapsed="libraryCollapsed" :inspector-collapsed="inspectorCollapsed" :copy-state="copyState"
      v-model:section="foundationSection" v-model:record-key="foundationKey" v-model:search="foundationSearch"
      @toggle-library="libraryToggle" @toggle-inspector="inspectorToggle"
      @select-section="narrowShell && !libraryCollapsed && libraryToggle()"
      @inspect="revealFoundationInspector" @copy="copy" />
    <template v-else>
    <StudioPanel v-show="!libraryCollapsed" id="asset-library" class="library-panel" label="资产库"
      aria-label="设计资产库" @collapse="libraryToggle">
      <template #header>
        <h1>{{ pkg.library }}</h1><span class="catalog-total">{{ pkg.assets.length }} {{ pkg.unit }}</span>
      </template>
      <template #tools>
        <label class="search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <span class="sr-only">搜索设计资产</span>
          <input v-model="search" type="search" autocomplete="off" placeholder="搜索设计资产" />
        </label>
        <nav class="asset-navigation" aria-label="资产分类">
          <button v-for="item in pkg.categories" :key="item.id" class="category-row" type="button"
            :title="item.label" :class="{ active: item.id === category }" :aria-pressed="item.id === category" @click="selectCategory(item.id)">
            <WorkbenchIcon :name="item.icon" /><span class="category-label">{{ item.label }}</span>
            <span class="category-count">{{ categoryCount(item.id) }}</span>
          </button>
        </nav>
      </template>
      <div v-if="groups.length" class="asset-section approved-asset-groups">
        <section v-for="group in groups" :key="group.id" class="approved-asset-group" :data-asset-group="group.id">
          <button class="section-label-row asset-group-toggle" type="button" :aria-expanded="groupExpanded(group.id)"
            :aria-controls="'asset-group-' + group.id" @click="toggleGroup(group.id)">
            <span>{{ group.label }}</span>
            <span class="asset-group-count"><span aria-hidden="true">·</span> {{ group.assets.length }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
          <div v-show="groupExpanded(group.id)" :id="'asset-group-' + group.id" class="asset-group-items">
            <button v-for="entry in group.assets" :key="entry.id" class="asset-row" type="button" :data-asset-id="entry.id"
              :class="{ active: entry.id === asset.id }" :aria-current="entry.id === asset.id ? 'page' : undefined"
              :title="`${assetTitle(entry)} · ${assetSubtitle(entry)}`" @click="setAsset(entry)">
              <span class="asset-thumbnail" aria-hidden="true"><span></span><span></span><span></span></span>
              <span class="asset-copy">
                <span class="asset-title-line">
                  <strong>{{ assetTitle(entry) }}</strong>
                  <span class="asset-state-tag is-released" :data-published-version="entry.version">v{{ entry.version }}</span>
                </span>
                <small>{{ assetSubtitle(entry) }}</small>
              </span>
            </button>
          </div>
        </section>
      </div>
      <p v-else class="empty-library" role="status">没有匹配的资产。</p>
      <template #footer>
        <div class="library-notice">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
          <p><strong>稳定消费版</strong> · {{ pkg.id === 'portal' ? '公开组件与源码样板' : '仅包含正式公开导出' }}<br />{{ pkg.name }}@{{ pkg.version }}</p>
        </div>
      </template>
    </StudioPanel>

    <main class="workspace preview-workspace asset-workspace">
      <div class="workspace-toolbar">
        <div class="breadcrumb">
          <StudioPanelToggle v-if="libraryCollapsed" label="资产库" controls="asset-library" @toggle="libraryToggle" />
          <strong class="toolbar-asset-title" :title="assetTitle(asset)">{{ assetTitle(asset) }}</strong>
        </div>
        <nav class="preview-view-tabs" role="tablist" aria-label="预览内容">
          <button v-for="(view, index) in activeViews" :id="'preview-tab-' + view.id" :key="view.id"
            type="button" role="tab" :aria-selected="selected.view === view.id"
            :tabindex="selected.view === view.id ? 0 : -1" aria-controls="preview-view-panel"
            @click="updateConfig({ view: view.id })" @keydown="moveView($event, index)">{{ view.label }}</button>
        </nav>
        <div class="toolbar-controls">
          <WorkbenchLink v-if="!offline" :href="pageUrl" target="_blank" rel="noopener">整页预览</WorkbenchLink>
          <WorkbenchButton v-else appearance="text" text-layout="inline" @click="openFullStage">整页预览</WorkbenchButton>
          <StudioPanelToggle v-if="inspectorCollapsed" side="right" label="检查器" controls="asset-inspector" @toggle="inspectorToggle" />
        </div>
      </div>

      <section id="preview-view-panel" role="tabpanel" :aria-labelledby="'preview-tab-' + selected.view"
        class="canvas" :class="'theme-' + selected.theme" aria-label="设计资产预览画布">
        <PreviewIntro :title="assetTitle(asset)" :description="asset.summary || ''"
          :scope-label="asset.sample ? asset.sampleKind : asset.publicImport.exportName" :authority-label="'v' + asset.version" authority-tone="approved" />
        <div v-show="renderView" class="consumer-canvas-stage" :class="{ 'page-preview-stage': overlayPreview }">
          <div v-if="selected.width" class="canvas-meta"><span>目标画布 {{ selected.width }}px</span></div>
          <div class="consumer-viewport-scroll">
            <div class="viewport-frame" :class="{ 'has-frame-width': selected.width, 'page-preview-frame': overlayPreview }"
              :style="selected.width ? { '--consumer-frame-width': selected.width + 'px' } : null">
              <PreviewFrame :title="`${assetTitle(asset)} Vue 3 预览`" :config="frameConfig"
                @updated="rendererProp" @status="rendererStatus" />
            </div>
          </div>
        </div>
        <AssetDocumentation v-if="!renderView" :asset="asset" :view="selected.view" :code="code"
          :copy-label="copyLabel" @copy="copy('code', $event)" />
      </section>
      <footer class="statusbar">
        <div><span v-if="status === 'ready'" class="pass-indicator"></span>渲染器{{ status === 'ready' ? '就绪' : '载入中' }}</div>
        <div>Vue 3 预览 · 隔离画布</div><div>{{ pkg.name }}@{{ pkg.version }}</div>
        <span class="consumer-font-notice">HarmonyOS Sans</span>
      </footer>
    </main>

    <StudioPanel v-show="!inspectorCollapsed" id="asset-inspector" side="right" class="inspector-panel"
      label="检查器" aria-label="预览检查器" @collapse="inspectorToggle">
      <template #header>
        <h2>预览配置</h2>
        <button type="button" class="quiet-button" @click="reset">重置配置</button>
      </template>
      <PreviewControls :key="asset.id" :scenario="scenario" :state="selected.state"
        :values="selected.props" :width="selected.width" @update:state="selectState"
        @update:values="updateControls" @update:width="updateConfig({ width: $event })">
        <template v-if="asset.sample" #guide>
          <section class="inspector-section inspector-card">
            <h2>{{ asset.group }}</h2>
            <h3>试一试</h3>
            <p>{{ asset.rules[0] }}</p>
            <h3>组装说明</h3>
            <p>{{ asset.useWhen[0] }}</p>
          </section>
        </template>
      </PreviewControls>
      <template #footer>
        <WorkbenchButton appearance="secondary" @click="copy('code', code)">{{ copyLabel }}</WorkbenchButton>
        <span v-if="copyState === 'failed'" role="status">复制失败，可在「可移植代码」中选取代码。</span>
      </template>
    </StudioPanel>
    </template>
  </div>

  <dialog v-if="offline" ref="fullDialog" class="consumer-fullscreen" aria-labelledby="consumer-full-title"
    @cancel.prevent="closeFullStage">
    <header v-if="fullConfig" class="consumer-fullscreen-toolbar">
      <button ref="returnButton" type="button" class="quiet-button" @click="closeFullStage">返回工作台</button>
      <strong id="consumer-full-title">{{ assetTitle(asset) }} · 整页预览</strong>
    </header>
    <div v-if="fullConfig" class="consumer-fullscreen-frame" :style="{ '--consumer-full-width': fullConfig.width ? fullConfig.width + 'px' : '100%' }">
      <PreviewFrame :title="`${assetTitle(asset)} 整页预览`" :config="fullConfig" @stage-close="closeFullStage" />
    </div>
  </dialog>
</template>
