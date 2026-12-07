<script setup>
import { computed } from 'vue';
import { WorkbenchButton } from '@workbench/ui-vue3';
import PreviewIntro from './PreviewIntro.vue';
import { assetTitle } from './catalog.js';

const props = defineProps({ asset: Object, view: String, code: String, copyLabel: String });
defineEmits(['copy']);
const spec = computed(() => props.asset.contract);
const sections = computed(() => [
  { label: '适用场景', items: props.asset.useWhen },
  { label: '使用约束', items: [...props.asset.rules, ...props.asset.avoidWhen] },
].filter(({ items }) => items.length));
const type = (definition) => definition.literals?.map((value) => JSON.stringify(value)).join(' | ') ?? definition.kind;
function defaultValue(name) {
  const value = props.asset.props[name]?.default;
  return value == null || typeof value === 'object' ? '—' : JSON.stringify(value);
}
</script>

<template>
  <article class="consumer-document">
    <PreviewIntro :title="assetTitle(asset)" :description="asset.summary || ''"
      :scope-label="asset.publicImport.exportName" :authority-label="'v' + asset.version" authority-tone="approved" />
    <section v-if="view === 'code'" class="consumer-document-section">
      <header class="consumer-code-heading">
        <h2>Vue 3 SFC</h2>
        <WorkbenchButton appearance="secondary" @click="$emit('copy', code)">{{ copyLabel }}</WorkbenchButton>
      </header>
      <pre class="consumer-code"><code>{{ code }}</code></pre>
    </section>
    <template v-else>
      <section v-for="{ label, items } in sections" :key="label" class="consumer-document-section">
        <h2>{{ label }}</h2>
        <ul><li v-for="item in items" :key="item">{{ typeof item === 'string' ? item : item.text ?? JSON.stringify(item) }}</li></ul>
      </section>
      <section class="consumer-document-section">
        <h2>公开导入</h2>
        <pre class="consumer-code"><code>import { {{ asset.publicImport.exportName }} } from '{{ asset.publicImport.moduleName }}'</code></pre>
      </section>
      <section v-if="spec" class="consumer-document-section">
        <h2>组件 API</h2>
        <div v-if="Object.keys(spec.props).length" class="consumer-api-scroll">
          <table class="consumer-api-table">
            <caption class="sr-only">组件公开属性</caption>
            <thead><tr><th scope="col">属性</th><th scope="col">类型</th><th scope="col">必填</th><th scope="col">包默认值</th></tr></thead>
            <tbody>
              <tr v-for="(definition, name) in spec.props" :key="name">
                <th scope="row"><code>{{ name }}</code></th><td>{{ type(definition) }}</td>
                <td>{{ definition.required ? '是' : '—' }}</td><td>{{ defaultValue(name) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3 v-if="spec.emits.length">事件</h3>
        <ul v-if="spec.emits.length" class="consumer-api-terms"><li v-for="event in spec.emits" :key="event"><code>{{ event }}</code></li></ul>
        <h3 v-if="spec.slots.length || spec.dynamicSlots?.length">插槽</h3>
        <ul v-if="spec.slots.length || spec.dynamicSlots?.length" class="consumer-api-terms">
          <li v-for="slot in [...spec.slots, ...(spec.dynamicSlots ?? [])]" :key="slot"><code>{{ slot }}</code></li>
        </ul>
      </section>
    </template>
  </article>
</template>
