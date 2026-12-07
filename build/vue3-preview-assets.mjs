import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import {
  installedAssets,
  singleTinyRobot,
  validateInputs,
  verifyInstalledPackageBytes,
} from '../shared/runtime/build-prototype.mjs';

const modules = [
  'vue',
  'vue-router',
  '@workbench/ui-vue3',
  'huawei-partner-ai-ui',
  'huawei-partner-ai-ui/parts',
  'huawei-partner-ai-ui/genui',
  'huawei-partner-portal-ui',
  '@opentiny/tiny-robot',
  '@opentiny/tiny-robot-kit',
  'dompurify',
  'markdown-it',
];
const styles = [
  '@workbench/ui-vue3/styles.css',
  '@opentiny/tiny-robot/dist/style.css',
  'huawei-partner-ai-ui/styles.css',
  'huawei-partner-portal-ui/styles.css',
];
const definitions = {
  'process.env.NODE_ENV': '"production"',
  __VUE_OPTIONS_API__: 'true',
  __VUE_PROD_DEVTOOLS__: 'false',
  __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
};

function packageRootOf(resolvedFile) {
  let dir = dirname(resolvedFile);
  while (!existsSync(resolve(dir, 'package.json'))) dir = dirname(dir);
  return dir;
}

function declarationRoots(require) {
  const vueRequire = createRequire(require.resolve('vue'));
  const runtimeRequire = createRequire(vueRequire.resolve('@vue/runtime-dom'));
  return {
    csstype: dirname(runtimeRequire.resolve('csstype/package.json')),
    vue: dirname(require.resolve('vue/package.json')),
    'vue-router': dirname(require.resolve('vue-router/package.json')),
    '@vue/runtime-dom': dirname(vueRequire.resolve('@vue/runtime-dom/package.json')),
    ...Object.fromEntries(
      ['runtime-core', 'reactivity', 'shared'].map((name) => [
        '@vue/' + name,
        dirname(runtimeRequire.resolve('@vue/' + name + '/package.json')),
      ]),
    ),
    '@workbench/ui-vue3': dirname(dirname(require.resolve('@workbench/ui-vue3/styles.css'))),
    'huawei-partner-ai-ui': dirname(dirname(require.resolve('huawei-partner-ai-ui/styles.css'))),
    'huawei-partner-portal-ui': dirname(dirname(require.resolve('huawei-partner-portal-ui/styles.css'))),
    '@opentiny/tiny-robot': dirname(require.resolve('@opentiny/tiny-robot/package.json')),
    '@opentiny/tiny-robot-kit': packageRootOf(require.resolve('@opentiny/tiny-robot-kit')),
  };
}

function addDeclarations(files, roots, tsLib) {
  for (const file of readdirSync(tsLib).filter((name) => /^lib(?:\..+)?\.d\.ts$/.test(name))) {
    files.set(
      'scripts/preview-toolchain/declarations/typescript-lib/' + file,
      readFileSync(resolve(tsLib, file)),
    );
  }
  function copy(directory, destination) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && !['node_modules', 'src', 'docs'].includes(entry.name)) {
        copy(resolve(directory, entry.name), destination + '/' + entry.name);
      } else if (entry.isFile() && /\.d\.[cm]?ts$/.test(entry.name)) {
        files.set(destination + '/' + entry.name, readFileSync(resolve(directory, entry.name)));
      }
    }
  }
  for (const [name, root] of Object.entries(roots)) {
    const destination = 'scripts/preview-toolchain/declarations/' + name;
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
    const types =
      manifest.types ??
      manifest.typings ??
      manifest.exports?.['.']?.types ??
      manifest.main?.replace(/\.[cm]?js$/, '.d.ts');
    if (!types || !existsSync(resolve(root, types)))
      throw new Error('PREVIEW_DECLARATION_ENTRY_MISSING: ' + name);
    const typeOnlyExports =
      name === 'huawei-partner-ai-ui'
        ? {
            '.': { types: './dist-lib/index.d.ts' },
            './parts': { types: './dist-lib/parts.d.ts' },
            './genui': { types: './dist-lib/genui/index.d.ts' },
          }
        : undefined;
    const pkgManifest =
      name === 'csstype'
        ? readFileSync(resolve(root, 'package.json'))
        : JSON.stringify({
            name,
            types,
            ...(typeOnlyExports ? { exports: typeOnlyExports } : {}),
          });
    files.set(destination + '/package.json', pkgManifest);
    copy(root, destination);
  }
}

function dependencyNotices(root, ...metafiles) {
  const notices = new Map();
  for (const input of metafiles.flatMap((file) => Object.keys(file.inputs))) {
    if (!input.includes('node_modules/')) continue;
    let directory = dirname(resolve(root, input));
    while (!existsSync(resolve(directory, 'package.json'))) directory = dirname(directory);
    const metadata = JSON.parse(readFileSync(resolve(directory, 'package.json'), 'utf8'));
    const key = metadata.name + '@' + metadata.version;
    if (notices.has(key)) continue;
    const license = ['LICENSE', 'LICENSE.txt', 'LICENSE.md', 'license', 'LICENSE-MIT']
      .map((file) => resolve(directory, file))
      .find(existsSync);
    notices.set(
      key,
      license
        ? readFileSync(license, 'utf8')
        : 'Declared license: ' + JSON.stringify(metadata.license),
    );
  }
  return (
    [...notices]
      .sort(([a], [b]) => a.localeCompare(b, 'en'))
      .map(([name, license]) => name + '\n' + license)
      .join('\n\n---\n\n') + '\n'
  );
}

const vueShim = 'pui-vue:vue';

export function validatePreviewRuntimeSplit({ metafile, vueDev, vueProd }) {
  const implementation = Object.keys(metafile.inputs).find((input) =>
    /(?:^|\/)node_modules\/(?:vue|@vue\/(?:runtime-dom|runtime-core|reactivity|shared))\//.test(
      input.replaceAll('\\', '/'),
    ),
  );
  if (implementation) throw new Error('PREVIEW_DUPLICATE_VUE: ' + implementation);
  const keys = (source) => Object.keys(runInNewContext(source + '\n;__PUIVue3Vue')).sort();
  if (JSON.stringify(keys(vueDev)) !== JSON.stringify(keys(vueProd)))
    throw new Error('PREVIEW_VUE_EXPORT_MISMATCH');
}

export async function buildVue3PreviewRuntime(root, lock) {
  const require = createRequire(resolve(root, 'package.json'));
  const esbuild = require('esbuild');
  const aiRoot = dirname(dirname(require.resolve('huawei-partner-ai-ui/styles.css')));
  const robot = {
    root: dirname(require.resolve('@opentiny/tiny-robot/package.json')),
    entry: require.resolve('@opentiny/tiny-robot'),
  };
  for (const pin of lock.packages) {
    const installedRoot = dirname(dirname(require.resolve(pin.name + '/styles.css')));
    verifyInstalledPackageBytes({ root, pin, installedRoot });
  }
  const common = {
    absWorkingDir: root,
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    write: false,
    metafile: true,
    minify: true,
    legalComments: 'none',
    logLevel: 'silent',
    define: definitions,
  };
  const vueEntry = require.resolve('vue/dist/vue.runtime.esm-bundler.js');
  const vueNames = Object.keys(require('vue'));
  const [dev, prod] = await Promise.all(
    ['development', 'production'].map((mode) =>
      esbuild.build({
        ...common,
        entryPoints: [vueEntry],
        format: 'iife',
        globalName: '__PUIVue3Vue',
        define: { ...definitions, 'process.env.NODE_ENV': JSON.stringify(mode) },
      }),
    ),
  );
  for (const build of [dev, prod]) validateInputs(root, build.metafile);
  const plugins = [
    {
      name: 'external-vue-runtime',
      setup(build) {
        build.onResolve({ filter: /^vue$/ }, () => ({ path: 'vue', namespace: 'pui-vue' }));
        build.onLoad({ filter: /^vue$/, namespace: 'pui-vue' }, () => ({
          contents: vueNames
            .map(
              (name) => `export const ${name} = globalThis.__PUIVue3Vue[${JSON.stringify(name)}];`,
            )
            .join('\n'),
        }));
      },
    },
    singleTinyRobot(robot),
    installedAssets(root, aiRoot),
  ];
  const entry = 'partner-ui-vue3-runtime';
  const exports = modules.map((name, index) =>
    name === 'vue'
      ? 'export const m0 = globalThis.__PUIVue3Vue;'
      : `export * as m${index} from ${JSON.stringify(name)};`,
  );
  const result = await esbuild.build({
    ...common,
    plugins,
    stdin: {
      contents: [...styles.map((name) => `import ${JSON.stringify(name)};`), ...exports].join('\n'),
      resolveDir: root,
    },
    format: 'iife',
    globalName: '__PUIVue3Runtime',
    outfile: entry + '.js',
  });
  const vueDev = dev.outputFiles[0].text;
  const vueProd = prod.outputFiles[0].text;
  validatePreviewRuntimeSplit({ metafile: result.metafile, vueDev, vueProd });
  const { [vueShim]: shim, ...diskInputs } = result.metafile.inputs;
  if (!shim) throw new Error('PREVIEW_VUE_SHIM_MISSING');
  validateInputs(root, { inputs: diskInputs });

  // Let esbuild resolve the real named exports so preview builds can diagnose
  // misspelled imports at compile time. The two default-only libraries are CJS/UMD.
  const named = modules.slice(1, -2);
  const probe = await esbuild.build({
    ...common,
    plugins,
    entryPoints: named.map((name, index) => ({ in: name, out: 'm' + (index + 1) })),
    outdir: '.cache/preview-exports',
    splitting: true,
  });
  const bindings = modules.map((name, index) => {
    const output = Object.entries(probe.metafile.outputs).find(([file]) =>
      file.endsWith(`/m${index}.js`),
    );
    return [name, name === 'vue' ? vueNames : (output?.[1].exports ?? ['default'])];
  });
  const manifest = {
    modules: Object.fromEntries(bindings),
    styles,
  };
  return {
    vueDev,
    vueProd,
    vueMetafiles: [dev.metafile, prod.metafile],
    js: result.outputFiles.find((file) => file.path.endsWith('.js')).text,
    css: result.outputFiles.find((file) => file.path.endsWith('.css')).text,
    manifest,
    metafile: result.metafile,
  };
}

export async function vue3PreviewAssets(root, lock) {
  const require = createRequire(resolve(root, 'package.json'));
  const esbuild = require('esbuild');
  const compilerEntry = require.resolve('@vue/compiler-sfc');
  const compilerSource = readFileSync(compilerEntry, 'utf8');
  const tsRoot = dirname(require.resolve('typescript/package.json'));
  const wasmRoot = dirname(require.resolve('esbuild-wasm/package.json'));
  // Vue embeds Consolidate's optional template engines in this CJS entry.
  // Offline preview inputs use HTML templates and reject preprocessors up front.
  const consolidate = /var consolidate\$2 = \{exports: \{\}\};[\s\S]+?var consolidate = [^\n]+\n/;
  if (!consolidate.test(compilerSource)) throw new Error('PREVIEW_COMPILER_ADAPTER_DRIFT');
  const [runtime, compiler, tsOutput] = await Promise.all([
    buildVue3PreviewRuntime(root, lock),
    esbuild.build({
      absWorkingDir: root,
      stdin: {
        contents: compilerSource.replace(consolidate, 'var consolidate = Object.create(null);\n'),
        resolveDir: dirname(compilerEntry),
        sourcefile: relative(root, compilerEntry).replaceAll('\\', '/'),
      },
      bundle: true,
      format: 'cjs',
      platform: 'node',
      target: 'node22',
      minify: true,
      write: false,
      metafile: true,
      logLevel: 'silent',
    }),
    esbuild.transform(readFileSync(require.resolve('typescript'), 'utf8'), {
      loader: 'js',
      minify: true,
      target: 'node22',
      legalComments: 'none',
    }),
  ]);
  const files = new Map([
    ['assets/preview-runtime/vue.dev.js', runtime.vueDev],
    ['assets/preview-runtime/vue.prod.js', runtime.vueProd],
    ['assets/preview-runtime/partner-ui-vue3-runtime.js', runtime.js],
    ['assets/preview-runtime/partner-ui-vue3-runtime.css', runtime.css],
    ['assets/preview-runtime/modules.json', JSON.stringify(runtime.manifest, null, 2) + '\n'],
    [
      'assets/preview-runtime/NOTICES.txt',
      dependencyNotices(root, ...runtime.vueMetafiles, runtime.metafile),
    ],
    ['scripts/preview-toolchain/compiler-sfc.cjs', compiler.outputFiles[0].contents],
    ['scripts/preview-toolchain/Compiler-NOTICES.txt', dependencyNotices(root, compiler.metafile)],
    ['scripts/preview-toolchain/typescript.cjs', tsOutput.code],
    ['scripts/preview-toolchain/TypeScript-LICENSE.txt', readFileSync(resolve(tsRoot, 'LICENSE.txt'))],
    [
      'scripts/preview-toolchain/TypeScript-NOTICES.txt',
      readFileSync(resolve(tsRoot, 'ThirdPartyNoticeText.txt')),
    ],
  ]);
  for (const name of [
    'lib/main.js',
    'bin/esbuild',
    'wasm_exec.js',
    'wasm_exec_node.js',
    'esbuild.wasm',
    'package.json',
    'LICENSE.md',
  ]) {
    let bytes = readFileSync(resolve(wasmRoot, name));
    if (name === 'lib/main.js') {
      const source = bytes.toString('utf8');
      if ((source.match(/return \["node", \[/g) ?? []).length !== 2)
        throw new Error('PREVIEW_WASM_ADAPTER_DRIFT');
      bytes = Buffer.from(source.replaceAll('return ["node", [', 'return [process.execPath, ['));
    }
    files.set('scripts/preview-toolchain/esbuild/' + name, bytes);
  }
  addDeclarations(files, declarationRoots(require), dirname(require.resolve('typescript')));
  return files;
}

// The source checkout uses installed maintenance dependencies. The packaged CLI
// resolves its compiler and runtime entirely within its own Skill directory.
export async function loadPreviewDevelopmentTools(root) {
  const require = createRequire(resolve(root, 'package.json'));
  const lock = JSON.parse(readFileSync(resolve(root, 'source.lock.json'), 'utf8'));
  return {
    runtime: await buildVue3PreviewRuntime(root, lock),
    compiler: require('@vue/compiler-sfc'),
    ts: require('typescript'),
    esbuild: require('esbuild'),
    declarations: declarationRoots(require),
  };
}
