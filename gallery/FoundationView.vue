<script setup>
import { computed, ref, watch } from 'vue';
import { WorkbenchButton } from '@workbench/ui-vue3';
import foundation from 'gallery:foundation';
import FoundationIcon from './components/FoundationIcon.vue';
import StudioPanel from './StudioPanel.vue';
import StudioPanelToggle from './StudioPanelToggle.vue';

const props = defineProps({
  pkg: { type: Object, required: true },
  theme: String,
  libraryCollapsed: Boolean,
  inspectorCollapsed: Boolean,
  copyState: String,
});
const emit = defineEmits(['toggle-library', 'toggle-inspector', 'select-section', 'inspect', 'copy']);
const section = defineModel('section', { type: String, required: true });
const recordKey = defineModel('recordKey', { type: String, required: true });
const search = defineModel('search', { type: String, required: true });

const sections = [
  { id: 'colors', label: '颜色' },
  { id: 'typography', label: '字体' },
  { id: 'spacing', label: '间距' },
  { id: 'radius', label: '圆角与阴影' },
  { id: 'icons', label: '图标' },
];
const colorOrder = ['品牌与强调', '文字与图标', '背景与填充', '边框与分隔线', '功能色'];
const firstColors = { workbench: 'color-brand', 'ai-ui': '--partner-ai-accent', portal: '--wb-color-brand' };
const themes = [{ id: 'light', label: '浅色' }, { id: 'dark', label: '深色' }];
const iconsPerPage = 48;
const iconPage = ref(0);
const canvas = ref(null);
const activeSection = computed(() => sections.find((item) => item.id === section.value) ?? sections[0]);
const records = computed(() => {
  const { tokens, icons } = foundation[props.pkg.name];
  return [...icons, ...tokens];
});
const filtered = computed(() => {
  const query = search.value.trim().toLowerCase();
  return !query ? records.value : records.value.filter((record) => [
    record.label, record.name, record.alias, record.group,
    ...(record.variables ?? []).flatMap(({ name, light, dark }) => [name, light, dark]),
  ].some((value) => String(value ?? '').toLowerCase().includes(query)));
});
const sectionCounts = computed(() => {
  const counts = {};
  for (const record of filtered.value) counts[record.section] = (counts[record.section] ?? 0) + 1;
  return counts;
});
const sectionMatches = computed(() => filtered.value.filter((record) => record.section === activeSection.value.id));
const filteredIcons = computed(() => sectionMatches.value.filter((record) => !record.variables));
const iconPages = computed(() => Math.ceil(filteredIcons.value.length / iconsPerPage));
const visible = computed(() => [
  ...filteredIcons.value.slice(iconPage.value * iconsPerPage, (iconPage.value + 1) * iconsPerPage),
  ...sectionMatches.value.filter((record) => record.variables),
]);
const groups = computed(() => {
  const groups = new Map();
  for (const record of visible.value) {
    if (!groups.has(record.group)) groups.set(record.group, { label: record.group, records: [] });
    groups.get(record.group).records.push(record);
  }
  const entries = [...groups.values()];
  if (activeSection.value.id === 'colors') {
    entries.sort((left, right) => colorOrder.indexOf(left.label) - colorOrder.indexOf(right.label));
    const brand = groups.get('品牌与强调')?.records;
    const index = brand?.findIndex((record) => record.key === firstColors[props.pkg.id]) ?? -1;
    if (index > 0) brand.unshift(...brand.splice(index, 1));
  }
  return entries;
});
const selected = computed(() =>
  visible.value.find((record) => record.key === recordKey.value) ?? groups.value[0]?.records[0],
);
const copyKind = computed(() => `foundation:${props.pkg.id}:${selected.value?.key}`);
const usesAiCss = computed(() => props.pkg.id === 'ai-ui');

watch([() => props.pkg.id, activeSection, search], () => {
  const index = filteredIcons.value.findIndex((record) => record.key === recordKey.value);
  iconPage.value = index < 0 ? 0 : Math.floor(index / iconsPerPage);
  canvas.value?.scrollTo(0, 0);
}, { immediate: true, flush: 'post' });
watch(selected, () => {
  document.querySelector('#foundation-inspector .studio-panel-body')?.scrollTo(0, 0);
}, { flush: 'post' });

function selectSection(id) {
  if (id !== section.value) recordKey.value = '';
  section.value = id;
  emit('select-section');
}
function pageIcons(direction) {
  iconPage.value += direction;
  recordKey.value = filteredIcons.value[iconPage.value * iconsPerPage].key;
  canvas.value?.scrollTo(0, 0);
}
function inspect(record) {
  recordKey.value = record.key;
  emit('inspect');
}
function copyRecord() {
  const record = selected.value;
  const text = record.fontFamily?.designName ?? record.variables?.map(({ name }) => name).join('\n') ?? record.name;
  emit('copy', copyKind.value, text);
}
function typeStyle(record) {
  if (record.fontFamily) return { fontFamily: `var(--wb-${record.key})` };
  const style = {};
  for (const variable of record.variables) {
    const name = variable.name;
    const value = variable[props.theme];
    if (/(?:font-family)$/.test(name)) style.fontFamily = value;
    if (/-weight$/.test(name)) style.fontWeight = value;
    if (/(?:line-height|-line)$/.test(name)) style.lineHeight = value;
    if (/-letter-spacing$/.test(name)) style.letterSpacing = value;
    if (/(?:-size)$/.test(name)) style.fontSize = value;
  }
  return style;
}
const valueOf = (record, theme = props.theme) => record.variables[0]?.[theme] ?? record.fontFamily?.designName;
const valueLabel = (record, theme) => record.colors?.[theme] ?? valueOf(record, theme) ?? '—';
const isLength = (value) => /^(?:[0-9.]+(?:px|rem|em|%)|var\(|calc\()/.test(value ?? '');
function dimensions(record) {
  if (!record.size) return '';
  const { width, height } = record.size;
  return `${Number(width.toFixed(2))} × ${Number(height.toFixed(2))} px`;
}
</script>

<template>
  <StudioPanel v-show="!libraryCollapsed" id="foundation-library" class="library-panel"
    label="基础规范导航" aria-label="基础规范导航" @collapse="emit('toggle-library')">
    <template #header>
      <h1>基础规范</h1><span class="catalog-total">{{ records.length }} 项</span>
    </template>
    <template #tools>
      <label class="search-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <span class="sr-only">搜索基础规范</span>
        <input v-model="search" type="search" autocomplete="off" placeholder="搜索基础规范" />
      </label>
      <nav class="asset-navigation" aria-label="基础规范分类">
        <button v-for="item in sections" :key="item.id" class="category-row" type="button"
          :class="{ active: item.id === activeSection.id }" :aria-pressed="item.id === activeSection.id"
          @click="selectSection(item.id)">
          <span class="category-icon section-glyph" aria-hidden="true">{{ item.label.slice(0, 1) }}</span>
          <span>{{ item.label }}</span><span class="category-count">{{ sectionCounts[item.id] ?? 0 }}</span>
        </button>
      </nav>
    </template>
    <template #footer>
      <div class="library-notice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7v5c0 5 3.4 8 8 9 4.6-1 8-4 8-9V7l-8-4Z" /><path d="m9 12 2 2 4-4" /></svg>
        <p>发布包基础规范 · 只读<br />{{ pkg.name }}@{{ pkg.version }}</p>
      </div>
    </template>
  </StudioPanel>

  <main class="workspace foundation-workspace">
    <div class="workspace-toolbar">
      <div class="breadcrumb">
        <StudioPanelToggle v-if="libraryCollapsed" label="基础规范导航" controls="foundation-library" @toggle="emit('toggle-library')" />
        <span>基础规范</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        <strong>{{ activeSection.label }}</strong>
      </div>
      <div class="toolbar-controls">
        <nav v-if="iconPages > 1" class="foundation-pages" aria-label="图标分页">
          <button class="icon-button" type="button" aria-label="上一页图标" :disabled="iconPage === 0" @click="pageIcons(-1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <span aria-live="polite">{{ iconPage + 1 }} / {{ iconPages }}</span>
          <button class="icon-button" type="button" aria-label="下一页图标" :disabled="iconPage + 1 === iconPages" @click="pageIcons(1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </nav>
        <StudioPanelToggle v-if="inspectorCollapsed" side="right" label="检查器" controls="foundation-inspector" @toggle="emit('toggle-inspector')" />
      </div>
    </div>

    <section ref="canvas" class="foundation-canvas" :aria-label="`${activeSection.label}基础规范`">
      <header class="foundation-intro">
        <div>
          <p class="eyebrow">{{ pkg.title }}</p>
          <h2>{{ activeSection.label }}</h2>
        </div>
        <div class="foundation-stat">
          <strong>{{ sectionMatches.length }}</strong>
          <span>个条目</span>
        </div>
      </header>
      <div class="foundation-groups">
        <section v-for="group in groups" :key="group.label" class="foundation-section-group">
          <div class="foundation-group-heading">
            <h3>{{ group.label }}</h3>
            <span>{{ group.records.length }} 项</span>
          </div>
          <div :class="{
            'semantic-color-grid': activeSection.id === 'colors',
            'typography-list': activeSection.id === 'typography',
            'measure-list': activeSection.id === 'spacing',
            'sample-grid': ['radius', 'icons'].includes(activeSection.id),
          }">
            <button v-for="record in group.records" :key="record.key" type="button"
              :class="{
                'foundation-card color-card': activeSection.id === 'colors',
                'type-row': activeSection.id === 'typography',
                'measure-row': activeSection.id === 'spacing',
                'sample-card': ['radius', 'icons'].includes(activeSection.id),
                selected: record.key === selected?.key,
              }"
              :data-foundation-entry="record.key" :aria-pressed="record.key === selected?.key"
              :title="record.name ?? record.label" @click="inspect(record)">
              <template v-if="activeSection.id === 'colors'">
                <span class="color-pair">
                  <i v-for="item in themes" :key="item.id" :class="{ 'partner-ai-card-theme': usesAiCss }"
                    :data-wb-theme="item.id" :style="{ background: valueOf(record, item.id) }" aria-hidden="true"></i>
                </span>
                <span class="foundation-card-copy">
                  <strong>{{ record.label }}</strong>
                  <span class="color-value-pair">
                    <small v-for="item in themes" :key="item.id" :title="item.label + ' · ' + valueOf(record, item.id)">
                      {{ valueLabel(record, item.id) }}
                    </small>
                  </span>
                </span>
              </template>
              <template v-else-if="activeSection.id === 'typography'">
                <span class="type-meta"><strong>{{ record.label }}</strong><small>{{ valueOf(record) }}</small></span>
                <span class="type-sample" :class="{ 'partner-ai-card-theme': usesAiCss }" :data-wb-theme="theme"
                  :style="typeStyle(record)" aria-hidden="true">{{ record.fontFamily?.designName ?? '让每个层级都清晰易读' }}</span>
              </template>
              <template v-else-if="activeSection.id === 'spacing'">
                <span><strong>{{ record.label }}</strong><small>{{ valueOf(record) }}</small></span>
                <i v-if="isLength(valueOf(record))" class="spacing-measure" :class="{ 'partner-ai-card-theme': usesAiCss }"
                  :data-wb-theme="theme" :style="{ width: valueOf(record) }" aria-hidden="true"></i>
              </template>
              <template v-else>
                <FoundationIcon v-if="!record.variables" :record="record" />
                <i v-else-if="record.domain === 'shadow'" class="shadow-sample" :class="{ 'partner-ai-card-theme': usesAiCss }"
                  :data-wb-theme="theme" :style="{ boxShadow: valueOf(record) }" aria-hidden="true"></i>
                <i v-else-if="record.domain === 'radius'" class="radius-sample" :class="{ 'partner-ai-card-theme': usesAiCss }"
                  :data-wb-theme="theme" :style="{ borderRadius: valueOf(record) }" aria-hidden="true"></i>
                <span v-else class="icon-stage">
                  <i class="icon-measure" :style="{ '--foundation-icon-measure': valueOf(record) }" aria-hidden="true"></i>
                </span>
                <strong>{{ record.label }}</strong>
                <small>{{ record.variables ? valueOf(record) : dimensions(record) }}</small>
              </template>
            </button>
          </div>
        </section>
      </div>
      <p v-if="!sectionMatches.length" class="empty-foundation" role="status">没有匹配的基础规范条目。</p>
    </section>
    <footer class="statusbar">
      <div><span class="pass-indicator"></span>基础规范已就绪</div>
      <div>{{ pkg.name }}@{{ pkg.version }}</div>
    </footer>
  </main>

  <StudioPanel v-show="!inspectorCollapsed" id="foundation-inspector" side="right" class="inspector-panel"
    label="检查器" aria-label="基础规范检查器" @collapse="emit('toggle-inspector')">
    <template #header><h2>{{ selected && !selected.variables ? '图标详情' : '规范键' }}</h2></template>
    <div v-if="selected" class="inspector-content">
      <section class="inspector-section foundation-inspector-head">
        <p class="eyebrow">{{ selected.group }}</p>
        <h2>{{ selected.label }}</h2>
      </section>
      <section v-if="selected.fontFamily" class="inspector-section foundation-icon-details" aria-label="字体族">
        <dl class="field-list">
          <div><dt>设计字体</dt><dd>{{ selected.fontFamily.designName }}</dd></div>
          <div><dt>平台回退</dt><dd>{{ selected.fontFamily.platformFallback }}</dd></div>
        </dl>
      </section>
      <section v-else-if="selected.variables" class="inspector-section foundation-values" aria-label="CSS 变量">
        <div v-for="variable in selected.variables" :key="variable.name" class="runtime-value">
          <code>{{ variable.name }}</code>
          <dl class="field-list">
            <div v-for="item in themes" :key="item.id" :class="{ 'is-current-theme': theme === item.id }">
              <dt>{{ item.label }}</dt><dd>{{ variable[item.id] ?? '—' }}</dd>
            </div>
            <div v-for="rule in variable.responsive" :key="rule.media">
              <dt>{{ rule.media }}</dt><dd>{{ rule.value }}</dd>
            </div>
          </dl>
        </div>
      </section>
      <section v-else class="inspector-section foundation-icon-details">
        <FoundationIcon :record="selected" />
        <dl class="field-list">
          <div><dt>名称</dt><dd><code>{{ selected.name }}</code></dd></div>
          <div v-if="selected.size"><dt>尺寸</dt><dd>{{ dimensions(selected) }}</dd></div>
        </dl>
      </section>
      <section class="inspector-section source-card">
        <p class="eyebrow">来源</p>
        <code>{{ selected.source }}</code>
      </section>
    </div>
    <template #footer>
      <WorkbenchButton v-if="selected" appearance="secondary" @click="copyRecord">
        {{ copyState === copyKind ? '已复制'
          : selected.fontFamily ? '复制字体名称' : selected.variables ? '复制变量名' : '复制图标名称' }}
      </WorkbenchButton>
      <span v-if="copyState === 'failed'" role="status">复制失败，可手动选取。</span>
    </template>
  </StudioPanel>
</template>
