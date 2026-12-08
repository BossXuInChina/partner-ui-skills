import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { extname, isAbsolute, relative, resolve, win32 } from 'node:path';

const mockFactories = {
  blank: ['mocks/api.ts', 'makeBlankMockApi'],
  'workbench-list': ['mocks/index.ts', 'createMockListApi'],
  'workbench-detail': ['mocks/index.ts', 'createMockDetailApi'],
  'workbench-dashboard': ['mocks/index.ts', 'createMockDashboardApi'],
  'workbench-multipage': ['mocks/index.ts', 'createMultipageMockApi'],
  'portal-role-learning': ['mocks/api.ts', 'createPortalRoleLearningMockApi'],
  'ai-chat': ['mocks/index.ts', 'makeAiChatMockApi'],
  'ai-assistant-workspace': ['mocks/index.ts', 'makeWorkspaceMockApi'],
  'ai-workspace-chat': ['mocks/index.ts', 'makeWorkspaceChatMockApi'],
};
const defaultEntries = [
  'src/main.ts',
  'src/main.js',
  'main.ts',
  'main.js',
  'src/App.vue',
  'App.vue',
];
const indexEntries = ['src/index.ts', 'src/index.js', 'index.ts', 'index.js'];
const componentApp = `
  import { createApp, h, Suspense } from 'vue';
  const mount = (component) => {
    return createApp({ render: () => h(Suspense, null, { default: () => h(component) }) });
  };
`;

function fileEntry(root, path, declared = false) {
  if (typeof path !== 'string' || (declared && win32.isAbsolute(path)))
    throw new Error(
      'ENTRY_INVALID: previewEntry must be a relative .ts, .js or .vue file inside --dir',
    );
  const file = resolve(root, path);
  const label = relative(root, file).replaceAll('\\', '/');
  const outside = (name) => isAbsolute(name) || name === '..' || name.startsWith('../');
  const extension = declared ? /\.(?:[jt]s|vue)$/ : /\.(?:[cm]?[jt]s|vue)$/;
  if (outside(label) || !extension.test(label))
    throw new Error('ENTRY_INVALID: choose a .ts, .js or .vue file inside --dir');
  if (!statSync(file, { throwIfNoEntry: false })?.isFile())
    throw new Error((declared ? 'PREVIEW_ENTRY_MISSING: ' : 'ENTRY_MISSING: ') + label);
  if (outside(relative(realpathSync(root), realpathSync(file)).replaceAll('\\', '/')))
    throw new Error('ENTRY_INVALID: entry resolves outside --dir');
  const specifier = JSON.stringify('./' + label);
  return {
    label,
    source:
      extname(file) === '.vue'
        ? `${componentApp}\nimport Page from ${specifier};\nmount(Page).mount('#app');`
        : `import ${specifier};`,
  };
}

export function previewEntry(root, explicit) {
  if (explicit !== undefined) return fileEntry(root, explicit);
  const manifestPath = resolve(root, 'delivery.json');
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;
  if (manifest && Object.hasOwn(manifest, 'previewEntry'))
    return fileEntry(root, manifest.previewEntry, true);
  if (
    manifest &&
    Object.hasOwn(mockFactories, manifest.template) &&
    existsSync(resolve(root, 'routes.ts'))
  ) {
    const [mock, factory] = mockFactories[manifest.template];
    const mockFile = './pages/' + manifest.template + '/' + mock;
    return {
      label: 'index.ts',
      source: `
        ${componentApp}
        import { createRouter, createWebHashHistory, RouterView } from 'vue-router';
        import { createFeatureRoutes } from './index.ts';
        import { ${factory} } from ${JSON.stringify(mockFile)};
        const routes = createFeatureRoutes(${factory}());
        const router = createRouter({
          history: createWebHashHistory(),
          routes: [{ path: '/', redirect: routes[0].path }, ...routes],
        });
        const app = mount(RouterView);
        app.use(router);
        await router.isReady();
        app.mount('#app');
      `,
    };
  }
  const available = (name) => statSync(resolve(root, name), { throwIfNoEntry: false })?.isFile();
  const main = defaultEntries.find(available);
  if (main) return fileEntry(root, main);
  const index = indexEntries.find(available);
  if (index) {
    const entry = fileEntry(root, index);
    const source = readFileSync(resolve(root, index), 'utf8');
    if (/\bexport\b/.test(source) && !/\b(?:createApp\b|mount\s*\()/.test(source))
      throw new Error(
        `ENTRY_EXPORT_ONLY: ${index} only exports modules and does not mount #app; pass --entry or define previewEntry in delivery.json`,
      );
    return entry;
  }
  throw new Error('ENTRY_MISSING: use --entry for a local .ts, .js or .vue file');
}
