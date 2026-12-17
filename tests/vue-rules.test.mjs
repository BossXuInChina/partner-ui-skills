import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  checkSource,
  checkVueDirectory,
  loadIconNames,
} from '../skills/partner-ui-vue3/scripts/check_vue.mjs';

const iconNames = new Set(['registered-search']);
const fixtures = [
  ['UI_METRIC_CARD','<template><div class="metric"/></template><style>.metric{padding:8px;border:1px solid;border-radius:4px}</style>','<template><div class="metric"/></template><style>.metric{display:grid;gap:8px}</style>'],
  ['UI_HERO_ACTION',`<template><PortalHero title="课程" v-if="view==='home'" @action="view='home'" /></template>`,`<template><PortalHero title="课程" v-if="view==='home'" @action="view='list'" /></template>`],
  ['UI_DEBUG_GRID','<template><WorkbenchCardGrid show-grid /></template>','<template><WorkbenchCardGrid :show-grid="false" /></template>'],
  ['UI_HERO_ACTION','<template><PortalHero title="课程" @action="() => {}" /></template>','<template><PortalHero title="课程" @action="go" /></template>'],
  ['SFC_PARSE', '<template><main></template>', '<template><main/></template>'],
  [
    'CSS_PARSE',
    '<template><main/></template><style>.host{padding:8px</style>',
    '<template><main/></template><style>.host{padding:8px}</style>',
  ],
  [
    'ICON_DYNAMIC',
    '<template><WorkbenchIcon :name="remote.icon" /></template>',
    '<template><WorkbenchIcon name="registered-search" /></template>',
  ],
  [
    'IMPORT_BOUNDARY',
    '<script setup>import x from "@workbench/ui-vue3/dist/internal.js"</script>',
    '<script setup>import { WorkbenchButton } from "@workbench/ui-vue3"; import "huawei-partner-ai-ui/styles.css"; import x from "./src/local";</script>',
  ],
  [
    'COMPONENT_CSS',
    '<template><main/></template><style>.host .wb-button {height:40px}</style>',
    '<template><main/></template><style>.host {height:400px}.partner-ai {height:400px}.host[data-note=".wb-button"] {width:100%}</style>',
  ],
  [
    'IMPORTANT',
    '<template><main/></template><style>.host {height:400px!important}</style>',
    '<template><main/></template><style>/* !important */.host {height:400px}</style>',
  ],
  [
    'COLOR_LITERAL',
    '<template><main/></template><style>.host {color:#fff}</style>',
    '<template><main/></template><style>.host {color:var(--wb-color-text-primary);background-image:url("image.svg#fff");content:"#fff"}</style>',
  ],
  [
    'SPACING_GRID',
    '<template><main/></template><style>.host {padding:14px}</style>',
    '<template><main/></template><style>.host {padding:16px 24px;gap:8px;border:1px solid var(--wb-color-border)}</style>',
  ],
  [
    'ICON_REGISTERED',
    '<template><WorkbenchIcon name="made-up" /></template>',
    '<template><WorkbenchIcon name="registered-search" /></template>',
  ],
  [
    'MOCK_BOUNDARY',
    '<script setup>import data from "./mocks/data"</script>',
    '<script setup>import data from "./api/data"</script>',
  ],
  [
    'RUNTIME_TEMPLATE',
    '<script setup>import {compile as make} from "vue";const x = make("<div/>")</script>',
    '<script setup>const description="compile( and template: are documentation"; // compile("<p/>")\nconst y={component:"Page"}</script>',
  ],
  [
    'UNSAFE_HTML',
    '<template><div v-html="html"/></template><script setup>const html="untrusted"</script>',
    '<template><div v-html="safeHtml"/></template><script setup>import DOMPurify from "dompurify";import {computed} from "vue"; const safeHtml=computed(()=>DOMPurify.sanitize(raw))</script>',
  ],
  [
    'BROWSER_DIALOG',
    '<script setup>window.confirm("Proceed?")</script>',
    '<template><p>alert( is mentioned in help text</p></template><script setup>const copy="confirm("</script>',
  ],
  [
    'PARTNER_GLOBAL',
    '<script setup>window.PartnerUI.foo();</script>',
    '<script setup>const help="window.PartnerUI and PartnerUI.Button";</script>',
  ],
];
for (const [rule, failing, passing] of fixtures) {
  test(`${rule}: failing fixture`, () => {
    const found = checkSource(failing, {
      file: 'src/Feature.vue',
      iconNames,
    }).filter((entry) => entry.rule === rule);
    assert.ok(found.length > 0);
    assert.ok(found.every((entry) => entry.line > 0));
    assert.ok(
      found.every(
        (entry) =>
          entry.severity ===
          (['SPACING_GRID', 'ICON_DYNAMIC'].includes(rule) ? 'warning' : 'error'),
      ),
    );
  });
  test(`${rule}: passing fixture`, () => {
    const found = checkSource(passing, { file: 'src/Feature.vue', iconNames });
    assert.equal(found.filter((entry) => entry.rule === rule).length, 0);
    assert.deepEqual(found, [], 'Passing input must not hide an unrelated parser/rule error.');
  });
}
test('parses import/export/dynamic/require ASTs and only rejects actual package internals', () => {
  const source = `export {x} from '../unpublished-checkout/packages/ui-vue3/src/x'; const x=import('@workbench/ui-vue3/internal');require('@workbench/ui-vue3/dist/x');const docs="import '@workbench/ui-vue3/private'";`;
  assert.equal(
    checkSource(source, { file: 'Feature.ts', iconNames }).filter(
      (entry) => entry.rule === 'IMPORT_BOUNDARY',
    ).length,
    3,
  );
});
test('template event expressions are scanned', () =>
  assert.ok(
    checkSource('<template><button @click="alert(\'bad\')">Open</button></template>', {
      iconNames,
    }).some((entry) => entry.rule === 'BROWSER_DIALOG'),
  ));
test('CSS :deep into package selectors is forbidden, comments and content are not selectors', () => {
  assert.ok(
    checkSource('<template><main/></template><style>.host :deep(.tr-chat) {height:400px}</style>', {
      iconNames,
    }).some((entry) => entry.rule === 'COMPONENT_CSS'),
  );
  assert.equal(
    checkSource(
      '<template><main/></template><style>/* .wb-button{} */.host::after{content:".tr-chat"}</style>',
      { iconNames },
    ).filter((entry) => entry.rule === 'COMPONENT_CSS').length,
    0,
  );
});
test('v-html does not trust a function merely named sanitize', () =>
  assert.ok(
    checkSource(
      '<script setup>const sanitize=x=>x</script><template><div v-html="sanitize(raw)"/></template>',
      { iconNames },
    ).some((entry) => entry.rule === 'UNSAFE_HTML'),
  ));
test('mock imports are permitted in test, mocks and development entry sources', () => {
  for (const file of ['src/mocks/a.ts', 'src/tests/a.ts', 'src/a.spec.ts', 'src/main.dev.ts'])
    assert.equal(
      checkSource('import x from "./mocks/x"', { file, iconNames }).filter(
        (entry) => entry.rule === 'MOCK_BOUNDARY',
      ).length,
      0,
    );
});
test('registered icon constants are resolved and dynamic names expose static boundary', () => {
  assert.equal(
    checkSource(
      '<script setup>const icon="registered-search"</script><template><WorkbenchIcon :name="icon" /></template>',
      { iconNames },
    ).filter((entry) => entry.rule.startsWith('ICON_')).length,
    0,
  );
  assert.ok(
    checkSource('<template><WorkbenchIcon :name="remote.icon" /></template>', {
      iconNames,
    }).some((entry) => entry.rule === 'ICON_DYNAMIC' && entry.severity === 'warning'),
  );
});
test('recursive scan excludes dependencies, generated content, mocks and tests', () => {
  const directory = mkdtempSync(join(tmpdir(), 'partner-vue-rules-'));
  try {
    for (const path of [
      'node_modules/a',
      'dist',
      'vendor',
      'mocks',
      'tests',
      '__tests__',
      '.artifacts',
    ]) {
      mkdirSync(join(directory, path), { recursive: true });
      writeFileSync(join(directory, path, 'bad.ts'), 'alert("bad")');
    }
    mkdirSync(join(directory, 'preview/runtime'), { recursive: true });
    writeFileSync(
      join(directory, 'preview/index.partner-vue3.html'),
      '<!doctype html><!-- Generated by partner-ui-vue3 preview_sfc. --><html></html>',
    );
    writeFileSync(join(directory, 'preview/runtime/partner-ui-vue3-runtime.css'), 'body{color:#fff!important}');
    writeFileSync(join(directory, 'safe.ts'), 'export const safe = true');
    writeFileSync(join(directory, 'negative.spec.ts'), 'alert("fixture")');
    let result = checkVueDirectory(directory, { iconNames });
    assert.equal(result.files, 1);
    assert.equal(result.errors, 0);
    mkdirSync(join(directory, 'src/preview'), { recursive: true });
    writeFileSync(join(directory, 'src', 'bad.vue'), '<script setup>\nalert("bad")\n</script>');
    writeFileSync(join(directory, 'src/preview', 'bad.vue'), '<script setup>\nalert("bad2")\n</script>');
    result = checkVueDirectory(directory, { iconNames });
    assert.equal(result.errors, 2);
    assert.equal(result.findings[0].line, 2);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
test('CLI errors fail, spacing warnings do not fail', () => {
  const directory = mkdtempSync(join(tmpdir(), 'partner-vue-cli-'));
  try {
    const file = join(directory, 'Feature.vue');
    writeFileSync(file, '<template><main/></template><style>.host{padding:3px}</style>');
    let run = spawnSync(
      process.execPath,
      ['skills/partner-ui-vue3/scripts/check_vue.mjs', directory],
      { encoding: 'utf8' },
    );
    assert.equal(run.status, 0);
    assert.match(run.stdout, /warning SPACING_GRID/);
    writeFileSync(file, '<script setup>alert("bad")</script>');
    run = spawnSync(process.execPath, ['skills/partner-ui-vue3/scripts/check_vue.mjs', directory], {
      encoding: 'utf8',
    });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /Feature.vue:1: error BROWSER_DIALOG/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
test('default icon registry is pinned public metadata', () =>
  assert.ok(loadIconNames().size > 100));

// Regressions are small consumer behaviors, not copies of the detection algorithm.
const checked = (source, file = 'src/Feature.vue') => checkSource(source, { file, iconNames });
const rejects = (rule, source) =>
  assert.ok(
    checked(source).some((item) => item.rule === rule),
    `Expected ${rule}`,
  );
const accepts = (source) => assert.deepEqual(checked(source), []);
const html = (script, expression = 'html', template = '') =>
  `<script setup>${script}</script><template><div v-html="${expression}"/>${template}</template>`;
const purify = `import DOMPurify from 'dompurify';import {computed} from 'vue';`;

for (const [name, source] of [
  [
    'conditional raw return',
    html(purify + `const html=computed(()=>{if(flag)return raw;return DOMPurify.sanitize(raw)})`),
  ],
  [
    'switch raw return',
    html(
      purify +
        `const html=computed(()=>{switch(kind){case 'raw':return raw;default:return DOMPurify.sanitize(raw)}})`,
    ),
  ],
  [
    'finally raw return',
    html(
      purify + `const html=computed(()=>{try{return DOMPurify.sanitize(raw)}finally{return raw}})`,
    ),
  ],
  [
    'inner declaration cannot sanitize outer name',
    html(purify + `const html=raw;function unused(){const html=DOMPurify.sanitize(raw)}`),
  ],
  ['rewritten local', html(purify + `let html=DOMPurify.sanitize(raw);html=raw`)],
  [
    'rewritten ref',
    html(purify + `import {ref} from 'vue';const html=ref(DOMPurify.sanitize(raw));html.value=raw`),
  ],
  [
    'mutable ref is not proven safe by its initializer',
    html(purify + `import {ref} from 'vue';const html=ref(DOMPurify.sanitize(raw))`),
  ],
  ['shadowed purifier', html(purify + `const html=computed((DOMPurify)=>DOMPurify.sanitize(raw))`)],
  [
    'shadowed computed',
    html(
      purify +
        `function f(computed){return computed(()=>DOMPurify.sanitize(raw))}const html=f(other)`,
    ),
  ],
  [
    'rewritten sanitizer through alias',
    html(purify + `const alias=DOMPurify;alias.sanitize=(x)=>x;const html=DOMPurify.sanitize(raw)`),
  ],
  [
    'rewritten sanitizer method',
    html(purify + `DOMPurify.sanitize=(x)=>x;const html=DOMPurify.sanitize(raw)`),
  ],
  [
    'template write invalidates sanitized const/ref',
    html(
      purify + `const html=computed(()=>DOMPurify.sanitize(raw))`,
      'html',
      `<button @click="html.value=raw">Change</button>`,
    ),
  ],
  [
    'slot variable shadows sanitized module name',
    `<script setup>${purify}const html=DOMPurify.sanitize(raw)</script><template><Widget v-slot="{html}"><div v-html="html"/></Widget></template>`,
  ],
  [
    'loop variable shadows sanitized module name',
    `<script setup>${purify}const html=DOMPurify.sanitize(raw)</script><template><div v-for="html in rows" v-html="html"/></template>`,
  ],
])
  test(`UNSAFE_HTML rejects ${name}`, () => rejects('UNSAFE_HTML', source));

test('UNSAFE_HTML accepts lexically resolved immutable sanitized aliases and all sanitized returns', () => {
  accepts(
    html(
      purify +
        `const html=computed(()=>{const clean=DOMPurify.sanitize(raw);if(flag)return clean;return DOMPurify.sanitize(other)})`,
    ),
  );
  accepts(
    html(
      `import {sanitize as clean} from 'dompurify';import {computed as derive} from 'vue';const initial=clean(raw);const html=derive(()=>{function unrelated(){return raw}return flag?initial:clean(other)})`,
    ),
  );
  accepts(html(purify + `const html=DOMPurify.sanitize(raw);function unused(){const html=raw}`));
});

for (const [name, source] of [
  ['Vue namespace compiler', `<script setup>import * as Vue from 'vue';Vue.compile(raw)</script>`],
  [
    'immutable Vue compiler alias',
    `<script setup>import {compile} from 'vue';const make=compile;make(raw)</script>`,
  ],
  [
    'constant createApp template',
    `<script setup>import {createApp} from 'vue';const text='<main/>';createApp({template:text})</script>`,
  ],
  [
    'constant defineComponent options',
    `<script setup>import {defineComponent} from 'vue';const text='<main/>';const options={template:text};defineComponent(options)</script>`,
  ],
  [
    'shorthand Vue template option',
    `<script setup>import {createSSRApp} from 'vue';const template='<main/>';createSSRApp({template})</script>`,
  ],
  [
    'SFC export-default template',
    `<script>const text='<main/>';export default {template:text}</script>`,
  ],
  ['defineOptions template macro', `<script setup>defineOptions({template:raw})</script>`],
])
  test(`RUNTIME_TEMPLATE rejects ${name}`, () => rejects('RUNTIME_TEMPLATE', source));

test('switch lexical names do not replace a sanitized module binding', () => {
  accepts(
    html(
      purify + `const html=DOMPurify.sanitize(raw);switch(kind){case 'local':const html=raw;break}`,
    ),
  );
});
test('runtime rules allow ordinary business fields and locally bound APIs', () => {
  accepts(
    `<script setup>const email={template:'welcome'};validator.compile(schema);const confirm=(dto)=>save(dto);confirm(input)</script>`,
  );
  accepts(
    `<script setup>import {compile} from 'vue';function local(compile){compile(schema)};const window={confirm:save};window.confirm(dto)</script>`,
  );
  accepts(
    `<script setup>import * as PartnerUI from '@workbench/ui-vue3';const Button=PartnerUI.WorkbenchButton</script>`,
  );
  accepts(
    `<script setup>function local(PartnerUI,confirm){PartnerUI.Button;confirm(dto)}</script>`,
  );
});
test('browser/global rules retain explicit globals and immutable browser aliases', () => {
  rejects('BROWSER_DIALOG', `<script setup>prompt('Value')</script>`);
  rejects('BROWSER_DIALOG', `<script setup>const ask=window.confirm;ask('Proceed?')</script>`);
  rejects('PARTNER_GLOBAL', `<script setup>PartnerUI.Button</script>`);
});
test('mock filename imports are rejected independently of directory names', () => {
  rejects('MOCK_BOUNDARY', `<script setup>import api from './api.mock.ts'</script>`);
  rejects('MOCK_BOUNDARY', `<script setup>const api=import('./api.mock.ts?raw')</script>`);
  assert.deepEqual(checked(`import api from './api.mock.ts'`, 'src/main.dev.ts'), []);
});
test('public icon aliases retain registry checking', () => {
  rejects(
    'ICON_REGISTERED',
    `<script setup>import {WorkbenchIcon as Icon} from '@workbench/ui-vue3'</script><template><Icon name="made-up"/></template>`,
  );
  accepts(
    `<script setup>import {WorkbenchIcon as Icon} from '@workbench/ui-vue3';const name='registered-search'</script><template><Icon :name="name"/></template>`,
  );
  accepts(
    `<script setup>import {WorkbenchIcon as Icon} from './local-icons'</script><template><Icon name="local-name"/></template>`,
  );
});
for (const [name, source, rule] of [
  [
    'inline bound CSS string',
    `<template><main :style="'color:#fff'"/></template>`,
    'COLOR_LITERAL',
  ],
  [
    'inline bound important string',
    `<template><main :style="'height:100px !important'"/></template>`,
    'IMPORTANT',
  ],
  [
    'constant style object',
    `<script setup>const host={padding:'3px'}</script><template><main :style="host"/></template>`,
    'SPACING_GRID',
  ],
  [
    'constant property and style array',
    `<script setup>const tone='#fff';const host={color:tone}</script><template><main :style="[host]"/></template>`,
    'COLOR_LITERAL',
  ],
  ['numeric spacing', `<template><main :style="{gap:3}"/></template>`, 'SPACING_GRID'],
  [
    'named CSS colour',
    `<template><main/></template><style>.host{color:rebeccapurple}</style>`,
    'COLOR_LITERAL',
  ],
  [
    'functional CSS colour',
    `<template><main/></template><style>.host{background:oklch(50% .2 30)}</style>`,
    'COLOR_LITERAL',
  ],
  [
    'RGB CSS colour',
    `<template><main/></template><style>.host{background:rgba(0,0,0,.2)}</style>`,
    'COLOR_LITERAL',
  ],
  [
    'class attribute internal selector',
    `<template><main/></template><style>[class~="wb-button"]{height:40px}</style>`,
    'COMPONENT_CSS',
  ],
  [
    'AI descendant selector',
    `<template><main/></template><style>.partner-ai > div{height:300px}</style>`,
    'COMPONENT_CSS',
  ],
  ['gap spacing', `<template><main/></template><style>.host{gap:3px}</style>`, 'SPACING_GRID'],
])
  test(`CSS rejects ${name}`, () => rejects(rule, source));
test('CSS allows static token styles and unrelated colour-like identifiers', () => {
  accepts(
    `<script setup>const host={color:'var(--red)',padding:'8px'}</script><template><main :style="[host]"/></template><style>.host{animation-name:red;color:currentColor;background:transparent}.host[data-note="wb-button"]{width:100%}</style>`,
  );
});
test('CLI --help succeeds without a directory', () => {
  const run = spawnSync(
    process.execPath,
    ['skills/partner-ui-vue3/scripts/check_vue.mjs', '--help'],
    { encoding: 'utf8' },
  );
  assert.equal(run.status, 0);
  assert.match(run.stdout, /Usage: check_vue\.mjs <directory>/);
  assert.equal(run.stderr, '');
});

function contractPage(script, template, options = {}) {
  return checkSource('<script setup lang="ts">' + script + '</script><template>' + template + '</template>', {
    iconNames, ...options,
  });
}

test('component check normalizes tags, bound literals, model props, native events and attributes', () => {
  const script = "import { WorkbenchTabs as LocalTabs } from '@workbench/ui-vue3';";
  for (const size of ['size="medium"', ":size=\"'medium'\"", ':size="bad"']) {
    const findings = contractPage(script + "const bad = 'medium';",
      '<local-tabs :items="[]" v-model="active" ' + size + ' />');
    assert.deepEqual(findings.map(f => [f.rule, f.severity]), [['PROP_VALUE', 'error']]);
    assert.match(findings[0].message, /Allowed: "small" \| "large"\./);
  }
  assert.deepEqual(contractPage(script, '<local-tabs size="small" :items="rows" v-model="active" ' +
    'aria-label="tabs" ref="tabs" class="ui" data-step="one" @change="changed" @keydown.enter="go" ' +
    '@update:model-value="changed"><template #panel>item</template></local-tabs>'), []);
  const unknown = contractPage(script, '<LocalTabs :items="rows" v-model:model-value="value" ' +
    'made-up="x" @made-up="act"><template v-slot:missing>item</template></LocalTabs>');
  assert.deepEqual(unknown.map(f => [f.rule, f.severity]), [
    ['EMIT_UNKNOWN', 'warning'], ['PROP_UNKNOWN', 'warning'], ['SLOT_UNKNOWN', 'warning'],
  ]);
});

test('required props use object spreads, dynamic slots use the declaration prefix', () => {
  const script = "import {WorkbenchScrollbar, WorkbenchTable} from '@workbench/ui-vue3';";
  const required = contractPage(script, '<WorkbenchScrollbar />');
  assert.deepEqual(required.map(f => [f.rule, f.severity]), [['PROP_REQUIRED', 'error']]);
  assert.match(required[0].message, /label/);
  assert.deepEqual(contractPage(script, '<WorkbenchScrollbar v-bind="attrs" />'), []);
  assert.deepEqual(contractPage(script, '<WorkbenchTable :columns="cols" row-key="id">' +
    '<template #cell-status>OK</template><template #header-title>title</template></WorkbenchTable>'), []);
  assert.deepEqual(contractPage(script, '<WorkbenchTable v-bind="cfg"><template #cellar>text</template></WorkbenchTable>')
    .map(f => f.rule), ['SLOT_UNKNOWN']);
});

test('async package components support member selectors, destructuring and aliases', () => {
  for (const select of ['mod => mod.ChatPanel', '({ ChatPanel }) => ChatPanel', '({ ChatPanel: chat }) => chat']) {
    const script = "import {defineAsyncComponent as lazy} from 'vue';const Panel=lazy(()=>" +
      "import('huawei-partner-ai-ui').then(" + select + "));";
    assert.deepEqual(contractPage(script, '<Panel v-bind="chat" @fullscreen-change="resize" wrong-prop/>')
      .map(f => [f.rule, f.severity]), [['PROP_UNKNOWN', 'warning']]);
  }
  const host = "import { AssistantHostLayout as Host } from 'huawei-partner-ai-ui'";
  assert.deepEqual(contractPage(host, '<Host open flow v-model:window-mode="mode" v-model:fullscreen="full"/>'), []);
  assert.deepEqual(contractPage("import {ChatPanel} from './local'", '<ChatPanel wrong-prop/>'), []);
});

test('native substitutes and Unicode icons are limited to business templates', () => {
  const html = '<template><select/><table/><textarea/><button>✕</button><label>★</label></template>';
  const findings = checkSource(html);
  assert.deepEqual(findings.map(f => f.rule), ['ICON_UNICODE', 'ICON_UNICODE', ...Array(4).fill('NATIVE_SUBSTITUTE')]);
  assert.ok(findings.every(f => f.severity === (f.rule === 'ICON_UNICODE' ? 'warning' : 'error')));
  assert.ok(findings.some(f => f.message.includes('ChatPanel')));
  for (const file of ['mocks/Example.vue', '__tests__/Example.vue', 'Example.mock.vue'])
    assert.deepEqual(checkSource(html, { file }), []);
  assert.equal(checkSource('<template><label>姓名<input/></label><button>确认</button></template>').filter(x=>x.severity==='error').length, 2);
});

test('delivery skeleton reports missing components and accepts only documented waivers and host shells', t => {
  const root = mkdtempSync(join(tmpdir(), 'skeleton-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (name, value) => writeFileSync(join(root, name), value);
  const required = ['WorkbenchTopNav', 'WorkbenchScrollbar', 'WorkbenchFooter', 'WorkbenchHostShell', 'ChatPanel', 'WorkbenchTable'];
  const manifest = reason => write('delivery.json', JSON.stringify({ skeleton: { required, waived: [{ name: 'WorkbenchTable', reason }] } }));
  manifest('');
  mkdirSync(join(root, 'mocks'));
  write('mocks/Fake.vue', '<template><WorkbenchTable/></template>');
  write('Page.vue', "<script setup>import {defineAsyncComponent} from 'vue'; const Chat=defineAsyncComponent(()=>" +
    "import('huawei-partner-ai-ui').then(m=>m.ChatPanel))</script><template><Chat v-bind=\"settings\"/></template>");
  const missing = () => checkVueDirectory(root, { iconNames }).findings.filter(f => f.rule === 'SKELETON_REQUIRED');
  assert.equal(missing().length, 5);
  manifest('No tabular content on this route');
  assert.equal(missing().length, 4);
  write('routes.ts', "export const shell = { shell: 'host' }");
  assert.deepEqual(missing(), []);
  write('routes.ts', "// For example, shell: 'host'\n");
  write('Mount.vue', '<template><Page shell="host"/></template>');
  assert.deepEqual(missing(), []);
});

test('test health follows relative named and type re-exports and skips external test dependencies', t => {
  const root = mkdtempSync(join(tmpdir(), 'test-health-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, '__tests__'));
  const findings = () => checkVueDirectory(root, { iconNames }).findings;
  assert.deepEqual(findings().map(f => [f.rule, f.severity]), [['TEST_DIR_EMPTY', 'warning']]);
  writeFileSync(join(root, 'model.ts'), 'export type Row = { id: string }; export const value = 1');
  writeFileSync(join(root, 'usePage.ts'), "export { type Row, value as current } from './model'");
  const spec = join(root, '__tests__/page.test.ts');
  writeFileSync(spec, "import {expect} from 'vitest';\nimport {type Row, current as v, removed} from '../usePage';");
  assert.deepEqual(findings().map(f => [f.rule, f.severity, f.line]), [['TEST_IMPORT_STALE', 'warning', 2]]);
  writeFileSync(spec, "import {type Row, current as v} from '../usePage';");
  assert.deepEqual(findings(), []);
});

test('--types checks standalone business TypeScript with strict indexed access and Vue declarations', t => {
  const root = mkdtempSync(join(tmpdir(), 'strict-feature-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'index.ts');
  const imports = "import {ref} from 'vue'; import Page from './Page.vue';\nexport {Page}; const rows = ref<string[]>([]);\n";
  writeFileSync(join(root, 'Page.vue'), '<template><main/></template>');
  writeFileSync(file, imports + 'export const label = rows.value[0].trim();');
  assert.deepEqual(checkVueDirectory(root, { iconNames }).findings, []);
  const strict = () => checkVueDirectory(root, { iconNames, types: true });
  const bad = strict().findings;
  assert.deepEqual(bad.map(f => [f.file, f.line, f.rule, f.severity]), [['index.ts', 3, 'TS_TYPE', 'error']]);
  assert.match(bad[0].message, /possibly 'undefined'/);
  writeFileSync(file, imports + "export const label = rows.value[0]?.trim() ?? '';");
  mkdirSync(join(root, 'preview'));
  writeFileSync(join(root, 'preview', 'broken.ts'), 'const x: never = 1;');
  writeFileSync(join(root, 'broken.spec.ts'), 'const x: never = 1;');
  assert.deepEqual(strict().findings, []);
});

test('global component tags use pinned contracts; unavailable contracts skip only their own checks', () => {
  const page = '<template><workbench-scrollbar axis="vertical"/><textarea/></template>';
  const present = checkSource(page).map(f => f.rule);
  assert.deepEqual(present, ['NATIVE_SUBSTITUTE', 'PROP_REQUIRED']);
  const absent = checkSource(page, { contracts: join(tmpdir(), 'absent-component-contracts', 'contracts.json') });
  assert.deepEqual(absent.map(f => f.rule), ['NATIVE_SUBSTITUTE']);
});

test('Workbench keeps presenter copy outside product UI without banning business terms', () => {
  const inspect = (body, file = 'pages/workbench-list/Page.vue') =>
    checkSource('<template><main>' + body + '</main></template>', { file })
      .filter(f => f.rule.startsWith('WB_'));
  for (const body of ['演示中可直接选用当时已有的资料并查看摘要。', '宁波场演示路线', '本次演示范围', '演示说明', '重置演示', '演示视角',
    '<Box title="演示日期"/>', '<Box :label="\'演示说明\'"/>', "{{ '演示路线' }}"]) {
    assert.equal(inspect(body)[0]?.rule, 'WB_STORY_COPY', body);
    assert.deepEqual(inspect(body, 'preview-entry/StoryControl.vue'), []);
    assert.deepEqual(inspect(body, 'pages/portal-role-learning/Page.vue'), []);
  }
  assert.deepEqual(inspect('演示样机采购 · 审批进度 · 待我审核 · 当前处理人 · 重置筛选'), []);
  assert.equal(inspect('<WorkbenchCard><WorkbenchCard/></WorkbenchCard>')[0]?.rule, 'WB_NESTED_CARD');
  const cards = '<WorkbenchMetricCard v-for="item in items" :key="item.id"/>';
  assert.equal(inspect(cards)[0]?.rule, 'WB_CARD_GRID');
  assert.deepEqual(inspect('<WorkbenchCardGrid>' + cards + '</WorkbenchCardGrid>'), []);
  const style = '<style>.jmf-hero{background:linear-gradient(red,white)}.jmf-hero::before{left:0;height:100%;background:var(--wb-color-brand)}</style>';
  const rules = checkSource('<template><WorkbenchCard/></template>' + style).map(f => f.rule);
  assert.ok(rules.includes('WB_CUSTOM_HERO') && rules.includes('WB_ACCENT_STRIPE'));
});

test('public controls first, composition and explicit pending gaps', () => {
  const inspect = html => checkSource('<script setup>import {WorkbenchEmptyState,WorkbenchButton} from "@workbench/ui-vue3"</script><template>' + html + '</template>');
  const bad = inspect('<input type="date"/><input type="checkbox"/><div role="button">提交</div><span @click="go">更多</span><dialog/><component is="select"/>');
  assert.equal(bad.filter(x=>x.rule==='NATIVE_SUBSTITUTE' && x.severity==='error').length, 6);
  assert.ok(bad.some(x=>x.message.includes("WorkbenchDatePicker")));
  assert.deepEqual(inspect('<section><p>业务信息</p><WorkbenchButton>保存</WorkbenchButton><input type="hidden"/><a href="/help">帮助</a></section>'), []);
  assert.ok(inspect('<div data-pui-gap="xx"/>').some(x=>x.rule==='UI_GAP_INVALID'));
  assert.ok(inspect('<WorkbenchEmptyState data-pui-gap="缺少审批标注"/>').some(x=>x.rule==='UI_GAP' && x.severity==='warning'));
  assert.ok(checkSource('<template><select/></template>', {file:'pages/portal-role-learning/Page.vue'}).some(x=>x.message.includes('PortalSelect')));
});

test('manual UI skins and undeclared public placeholders cannot pass as ordinary content', () => {
  for (const sample of [
    '<template><div class="pui-custom">自制操作</div></template>',
    '<template><section class="course-card"/></template><style>.course-card{padding:16px;background:var(--wb-color-surface-page);border-radius:8px}</style>',
    '<template><svg><path d="M0 0"/></svg></template>',
    '<script setup>import {PortalEmptyState} from "huawei-partner-portal-ui"</script><template><PortalEmptyState type="coming-soon"/></template>',
  ]) assert.ok(checkSource(sample).some(f=>f.severity==='error' && /^UI_/.test(f.rule)));
  assert.deepEqual(checkSource('<template><section class="cards"><article>业务资料</article></section></template><style>.cards{display:grid;gap:16px}</style>'), []);
});

test('Portal options use filters, while query and reset remain actions', () => {
  const rules = body => checkSource(`<script setup>
    import {PortalButton as Action, PortalFilterChips} from 'huawei-partner-portal-ui'
    </script><template>${body}</template>`).filter(f => f.rule.startsWith('PORTAL_')).map(f => f.rule);
  assert.deepEqual(rules(`<Action v-for="x in options" :appearance="direction === x ? 'primary' : 'text'" @click="direction=x"/>`), ['PORTAL_BUTTON_FILTER']);
  assert.deepEqual(rules('<Action appearance="text" @click="setFilter(x)"/>'), ['PORTAL_BUTTON_FILTER']);
  assert.deepEqual(rules('<PortalFilterChips v-model="category" :items="items"/><Action>查询</Action><Action appearance="text" @click="reset">重置筛选</Action>'), []);
  assert.deepEqual(rules('<Action/><Action appearance="primary"/>'), ['PORTAL_PRIMARY_GROUP']);
  assert.deepEqual(rules('<article v-for="c in courses"><Action>查看</Action></article>'), ['PORTAL_PRIMARY_GROUP']);
  assert.deepEqual(rules('<article v-for="c in courses"><Action appearance="secondary">查看</Action></article>'), []);
  assert.deepEqual(rules('<section><Action/></section><section><Action/></section>'), []);
  assert.deepEqual(rules('<Action v-if="ready"/><Action v-else/>'), []);
});

test('field purpose distinguishes email entry, search and dates', () => {
  const hits = node => checkSource(`<template>${node}</template>`).filter(x=>x.rule==='UI_FIELD_ROLE').length;
  assert.equal(hits('<PortalSearchField v-model="email" placeholder="请输入联系邮箱"/>'),1);
  assert.equal(hits('<WorkbenchInput v-model="current.date" placeholder="到货日 YYYY-MM-DD"/>'),1);
  assert.equal(hits('<PortalSearchField v-model="email" placeholder="按邮箱搜索"/>'),0);
  assert.equal(hits('<WorkbenchInput v-model="candidate"/>'),0);
  assert.equal(hits('<PortalInput v-model="email"/><WorkbenchDatePicker v-model="current.date"/>'),0);
});

test('pressed card actions are distinct from selectable filter options',()=>{
  const flags = body=>checkSource('<template>'+body+'</template>',{file:'pages/portal-test/Page.vue'}).filter(f=>f.rule==='PORTAL_BUTTON_FILTER');
  assert.equal(flags('<div v-for="item in cards"><PortalButton appearance="secondary" :aria-pressed="item.saved" @click="item.saved=!item.saved">收藏</PortalButton></div>').length,0);
  assert.equal(flags('<span v-for="x in options"><PortalButton appearance="text" @click="category=x">选项</PortalButton></span>').length,1);
});

test('shared action groups, portal blocks and independent dialog regions',()=>{
  const hits = body=>checkSource('<template>'+body+'</template>').filter(f=>f.rule==='UI_PRIMARY_GROUP');
  assert.equal(hits('<div><WorkbenchButton>确认</WorkbenchButton><WorkbenchButton v-bind="{id:1}">取消</WorkbenchButton></div>').length,1);
  assert.equal(hits('<WorkbenchButton/><WorkbenchDrawer><template #footer><WorkbenchButton/><WorkbenchButton appearance="secondary"/></template></WorkbenchDrawer>').length,0);
  const portal=body=>checkSource('<template>'+body+'</template>',{file:'pages/portal-test/Page.vue'}).filter(f=>f.rule==='PORTAL_BLOCK');
  assert.equal(portal('<section class="hero"><h1>标题</h1></section>').length,1);
  assert.equal(portal('<article v-for="x in items"><h3>标题</h3><PortalButton appearance="text"/></article>').length,1);
  assert.equal(portal('<div class="hero"><PortalHero title="标题"/></div>').length,0);
});

test('a bound secondary button is not an implicit primary',()=>{
  const findings=checkSource(`<template><WorkbenchButton/><WorkbenchButton v-bind="{appearance:'secondary'}"/></template>`);
  assert.equal(findings.some(f=>f.rule==='UI_PRIMARY_GROUP'),false);
});

test('standalone cancel requires solid secondary and chat errors cannot be constant', () => {
  const has = (body, rule = 'UI_CANCEL_BUTTON') => checkSource('<template>'+body+'</template>').some(f=>f.rule===rule);
  assert.ok(has('<WorkbenchButton appearance="text">取消</WorkbenchButton>'));
  assert.ok(has('<WorkbenchButton>{{ text.cancel }}</WorkbenchButton>'));
  assert.ok(!has('<WorkbenchButton appearance="secondary">取消</WorkbenchButton>'));
  assert.ok(!has('<WorkbenchButton appearance="text">取消报名</WorkbenchButton>'));
  assert.ok(has('<ChatPanel error="生成中断"/>','UI_CHAT_ERROR'));
  assert.ok(!has('<ChatPanel :error="currentFailure"/>','UI_CHAT_ERROR'));
});
