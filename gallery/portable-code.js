import { propSpecs } from './configuration.js';

const literal = (value) => JSON.stringify(value, null, 2).replaceAll('<', '\\u003c');
const kebab = (value) => value.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());

export function portableCode(asset, values, valueProfile) {
  const { exportName, moduleName } = asset.publicImport;
  const specs = propSpecs(asset);
  const imports = new Set([exportName]);
  const declarations = [];
  const vue = new Set(['reactive']);
  const bound = Object.fromEntries(Object.entries(values).filter(([name]) => specs[name] && !specs[name].adapter));
  const updateEvents = (asset.contract?.emits ?? []).filter((event) => event.startsWith('update:'));
  const listeners = updateEvents.map((event) => {
    const key = event.slice(7).replace(/-([a-z])/g, (_, char) => char.toUpperCase());
    return specs[key] ? ` @${kebab(event)}="props.${key} = $event"` : '';
  }).join('');
  const tag = `<${exportName} v-bind="props"${listeners}`;
  let component = tag + ' />';
  if (values.slotText !== undefined) {
    declarations.push(`const content = ${literal(values.slotText)}`);
    component = tag + '>{{ content }}' + `</${exportName}>`;
  }
  if (['wb-drawer', 'wb-modal', 'wb-feedback-dialog', 'wb-management-form-modal'].includes(asset.id)) {
    imports.add('WorkbenchButton');
    if (asset.id === 'wb-drawer' || asset.id === 'wb-modal') {
      imports.add('WorkbenchInput');
      declarations.push('const contact = reactive({ name: "林青", email: "lin@example.test" })');
      component = [
        '<WorkbenchButton appearance="secondary" @click="props.modelValue = true">打开配置</WorkbenchButton>',
        tag + '>',
        '  <WorkbenchInput v-model="contact.name" aria-label="联系人" />',
        '  <WorkbenchInput v-model="contact.email" aria-label="接收邮箱" />',
        `</${exportName}>`,
      ].join('\n');
    } else {
      component = '<WorkbenchButton appearance="secondary" @click="props.modelValue = true">打开</WorkbenchButton>\n' + component;
    }
  }
  if (asset.id === 'ui-dialog') {
    vue.add('ref');
    imports.add('BusinessOverlayHost');
    declarations.push(`const open = ref(${literal(values.modelValue)})`);
    declarations.push(`const title = ${literal(values.title)}`);
    declarations.push('const region = ref(null)');
    component = [
      '<BusinessOverlayHost :region="region">',
      '  <div ref="region"><button type="button" @click="open = true">打开对话框</button></div>',
      '  <UiDialog v-if="open" v-bind="props" @close="open = false">',
      '    <h2 :id="props.titleId">{{ title }}</h2>',
      '    <button type="button" @click="open = false">关闭</button>',
      '  </UiDialog>',
      '</BusinessOverlayHost>',
    ].join('\n');
  }
  if (asset.id === 'agreement-assistant-panel') {
    declarations.push([
      'const adapter = {',
      '  async *stream() { yield { kind: "text", text: "有 3 份协议需要在本月续签。" } },',
      '  async updateAgreement() { throw new Error("请接入伙伴协议更新接口") },',
      '  async renewAgreement() { throw new Error("请接入伙伴协议续签接口") },',
      '}',
    ].join('\n'));
    component = tag + ' :adapter="adapter" />';
  }
  if (asset.id === 'conversation-history-panel') {
    vue.add('ref');
    declarations.push('const anchor = ref(null)');
    component = [
      '<button ref="anchor" type="button" @click="props.open = !props.open">历史会话</button>',
      tag + ' v-if="anchor" :anchor="anchor"',
      '  :select="async id => { props.selected = id; return true }"',
      '  :clear="async () => { props.records = []; return true }"',
      '  :remove="async id => { props.records = props.records.filter(record => record.id !== id); return true }"',
      '  @close="props.open = false" />',
    ].join('\n');
  }
  if (asset.id === 'portal-floor') {
    component = tag + '>\n  <p>查看岗位能力要求、学习地图与认证课程。</p>\n</PortalFloor>';
  }
  if (asset.id === 'wb-tooltip' || asset.id === 'wb-popover' || asset.id === 'wb-popconfirm') {
    imports.add('WorkbenchButton');
    component = tag + '>\n  <template #trigger="{ aria }">\n    <WorkbenchButton v-bind="aria">查看说明</WorkbenchButton>\n  </template>'
      + (asset.id === 'wb-popover' ? '\n  <p>{{ content }}</p>' : '') + `\n</${exportName}>`;
  }
  if (asset.id === 'wb-carousel') {
    component = tag + '>\n  <template #slide="{ item }"><h3>{{ item.title }}</h3><p>{{ item.text }}</p></template>\n</WorkbenchCarousel>';
  }
  if (asset.id === 'wb-collapse') {
    imports.add('WorkbenchCollapseItem');
    vue.add('ref');
    declarations.push(`const expanded = ref(${literal(values.expanded)})`);
    component = '<WorkbenchCollapse>\n  <WorkbenchCollapseItem v-model="expanded" title="最近活动">已更新续签提醒设置。</WorkbenchCollapseItem>\n</WorkbenchCollapse>';
  }
  if (asset.id === 'wb-form') {
    imports.add('WorkbenchFormItem');
    imports.add('WorkbenchInput');
    component = tag + '>\n  <WorkbenchFormItem label="联系人" prop="name">\n    <WorkbenchInput v-model="props.model.name" />\n  </WorkbenchFormItem>\n</WorkbenchForm>';
  }
  if (asset.id === 'wb-scrollbar') {
    component = tag + ' style="height: 240px">\n  <p v-for="number in 18" :key="number">项目 {{ number }} · 伙伴服务工单</p>\n</WorkbenchScrollbar>';
  }
  if (asset.id === 'wb-card' || asset.id === 'wb-content-section') {
    component = tag + '>\n  <p>定期核对合作范围与联系人信息。</p>\n</' + exportName + '>';
  }
  const styles = [`import '@workbench/ui-vue3/styles.css'`];
  if (valueProfile === 'portal') styles.push(`import '@workbench/ui-vue3/profiles/portal.css'`);
  if (moduleName !== '@workbench/ui-vue3') styles.push(`import '${asset.source}/styles.css'`);
  const script = [
    `import { ${[...vue].join(', ')} } from 'vue'`,
    `import { ${[...imports].join(', ')} } from '${moduleName}'`,
    ...styles, '',
    `const props = reactive(${literal(bound)})`, ...declarations,
  ];
  return '<script setup>\n' + script.join('\n') + '\n</script>\n\n<template>\n'
    + component.split('\n').map((line) => '  ' + line).join('\n') + '\n</template>\n';
}
