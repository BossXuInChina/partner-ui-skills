import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, transformSync } from 'esbuild';
import {
  createFeature,
  FEATURE_TEMPLATES,
  readFeaturePackageIdentity,
  renderFeatureDelivery,
} from '../skills/partner-ui-vue3/scripts/new_feature.mjs';
import { queryTemplates } from '../skills/partner-ui-vue3/scripts/templates.mjs';
import { findIcons, loadIconRegistry } from '../skills/partner-ui-vue3/scripts/find_icon.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skill = resolve(root, 'skills/partner-ui-vue3');
const skillVersion = JSON.parse(readFileSync(resolve(skill, 'skill.json'), 'utf8')).version;
const featureScript = resolve(skill, 'scripts/new_feature.mjs');
const iconScript = resolve(skill, 'scripts/find_icon.mjs');
const temporary = () => mkdtempSync(resolve(tmpdir(), 'partner-feature-tools-'));
function portableSkill(parent) {
  const portable = resolve(parent, 'skill');
  for (const path of ['assets/templates', 'assets/scaffold', 'assets/portal-demo'])
    cpSync(resolve(skill, path), resolve(portable, path), { recursive: true });
  mkdirSync(resolve(portable, 'assets/harness/src'), { recursive: true });
  cpSync(
    resolve(skill, 'assets/harness/src/feature-dom.d.ts'),
    resolve(portable, 'assets/harness/src/feature-dom.d.ts'),
  );
  cpSync(resolve(skill, 'skill.json'), resolve(portable, 'skill.json'));
  mkdirSync(resolve(portable, 'scripts'));
  for (const asset of ['scripts/preview/component-inventory.mjs', 'scripts/preview-toolchain/compiler-sfc.cjs', 'references/component-contracts.json'])
    cpSync(resolve(skill, asset), resolve(portable, asset));
  for (const name of ['new_feature.mjs', 'find_icon.mjs'])
    cpSync(resolve(skill, 'scripts', name), resolve(portable, 'scripts', name));
  mkdirSync(resolve(portable, 'references'), { recursive: true });
  cpSync(resolve(skill, 'references/icons.json'), resolve(portable, 'references/icons.json'));
  cpSync(resolve(root, 'source.lock.json'), resolve(portable, 'source.lock.json'));
  cpSync(resolve(root, 'vendor'), resolve(portable, 'vendor'), {
    recursive: true,
  });
  return portable;
}
function runScript(script, args, cwd = root) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd,
    env: { ...process.env, PATH: '' },
    encoding: 'utf8',
  });
}

test('all source templates produce closed feature starts and truthful unverified manifests', () => {
  const parent = temporary();
  const originalLock = readFileSync(resolve(root, 'source.lock.json'), 'utf8');
  const originalManifest = readFileSync(resolve(root, 'package.json'), 'utf8');
  try {
    assert.equal(Object.keys(FEATURE_TEMPLATES).length, 9);
    for (const template of Object.keys(FEATURE_TEMPLATES)) {
      const name = 'feature-' + template;
      const result = createFeature({
        name,
        template,
        directory: resolve(parent, name),
      });
      assert.ok(existsSync(resolve(result.directory, `pages/${template}/Page.vue`)));
      assert.ok(existsSync(resolve(result.directory, 'styles/layout.css')));
      assert.ok(existsSync(resolve(result.directory, 'feature-dom.d.ts')));
      assert.ok(result.files.some((file) => file.includes('/mocks/')));
      assert.ok(result.files.some((file) => file.includes('/__tests__/')));
      assert.ok(!result.files.some((file) => /\.(?:ttf|otf|woff2?|tgz)$/.test(file)));
      assert.equal(existsSync(resolve(result.directory, 'vendor')), false);
      for (const file of result.files.filter((file) => /\.(?:ts|vue)$/.test(file))) {
        const source = readFileSync(resolve(result.directory, file), 'utf8');
        assert.doesNotMatch(source, /['"]@scaffold\//);
        for (const match of source.matchAll(
          /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"](\.[^'"]+)['"]/g,
        )) {
          const candidate = resolve(dirname(resolve(result.directory, file)), match[1]);
          assert.ok(
            ['', '.ts', '.vue', '.css', '/index.ts'].some((suffix) =>
              existsSync(candidate + suffix),
            ),
            `${template}: unresolved ${match[1]} in ${file}`,
          );
        }
      }
      const manifest = JSON.parse(readFileSync(resolve(result.directory, 'delivery.json'), 'utf8'));
      assert.equal(manifest.skillVersion, skillVersion);
      assert.ok(manifest.knownLimits.every((limit) => !limit.includes('skillVersion is null')));
      assert.equal(manifest.vue.requested, '3.5.13');
      assert.equal(manifest.vue.toolchainVerified, '3.5.42');
      assert.equal(manifest.previewEntry, 'preview-entry/dev-entry.ts');
      const entry = readFileSync(resolve(result.directory, manifest.previewEntry), 'utf8');
      assert.match(entry, /createWebHashHistory\(\)/);
      assert.match(entry, /createFeatureRoutes.+from ['"]\.\.\/index['"]/);
      assert.match(entry, new RegExp(FEATURE_TEMPLATES[template].mock[1]));
      assert.match(entry, /mount\('#app'\)/);
      assert.deepEqual(manifest.skeleton, {
        required: FEATURE_TEMPLATES[template].skeletonRequired,
        waived: [],
      });
      assert.ok(
        manifest.skeleton.required.every((component) =>
          manifest.pages[0].components.includes(component),
        ),
      );
      assert.equal(manifest.vue.resolved, null);
      assert.equal(manifest.vue.singleInstance, null);
      assert.ok(
        manifest.checks.every((check) => check.result === 'not-run' && check.durationMs === null),
      );
      assert.ok(
        manifest.api.every(
          (api) => api.status === 'assumed' && api.path === null && api.method === null,
        ),
      );
      assert.equal(manifest.pages[0].route, '/' + name);
      assert.ok(manifest.pages[0].components.includes(
        template === 'portal-role-learning' ? 'PortalSiteLayout' : 'WorkbenchTopNav',
      ));
      assert.equal(
        readFileSync(resolve(result.directory, 'DELIVERY.md'), 'utf8'),
        renderFeatureDelivery(manifest),
      );
      assert.doesNotMatch(
        readFileSync(resolve(result.directory, 'index.ts'), 'utf8'),
        /export\s*{\s*default\s+as/,
      );
      if (template === 'blank')
        assert.equal(
          result.files.some((file) => file.startsWith('scaffold/')),
          false,
        );
      if (template === 'ai-chat') assert.ok(manifest.pages[0].components.includes('ChatPanel'));
      if (template === 'ai-assistant-workspace')
        assert.ok(manifest.pages[0].components.includes('AgreementAssistantPanel'));
    }
    assert.equal(readFileSync(resolve(root, 'source.lock.json'), 'utf8'), originalLock);
    assert.equal(readFileSync(resolve(root, 'package.json'), 'utf8'), originalManifest);
    assert.ok(readdirSync(parent).every((name) => !name.includes('staging')));
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('all independent Skills declare their version and user-controlled releases', () => {
  for (const name of [
    'partner-ui-vue3',
    'partner-ui-review',
    'design-requirement-canvas',
  ]) {
    const declaration = JSON.parse(
      readFileSync(resolve(root, 'skills', name, 'skill.json'), 'utf8'),
    );
    assert.equal(declaration.name, name);
    assert.match(declaration.version, /^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$/);
    if (declaration.releasePolicy !== undefined)
      assert.equal(declaration.releasePolicy, 'user-decides');
  }
});

test('a portable skill generates a standalone Portal demo with the exact local consumer archives', () => {
  const parent = temporary();
  try {
    const portable = portableSkill(parent);
    const { directory, manifest, files } = createFeature({
      name: 'portal-learning-demo',
      template: 'portal-role-learning',
      directory: resolve(parent, 'portal-learning-demo'),
      skillRoot: portable,
      standalone: true,
    });
    assert.deepEqual(manifest.packages.map(({ name }) => name), [
      '@workbench/ui-vue3', 'huawei-partner-portal-ui',
    ]);
    const project = JSON.parse(readFileSync(resolve(directory, 'package.json'), 'utf8'));
    for (const { name, source } of manifest.packages) {
      assert.equal(source.scope, 'project');
      assert.equal(source.copiedToFeature, true);
      assert.equal(project.dependencies[name], 'file:' + source.file);
      assert.deepEqual(
        readFileSync(resolve(directory, source.file)),
        readFileSync(resolve(portable, source.file)),
      );
    }
    assert.equal(manifest.pages[0].route, '/');
    assert.ok(files.includes('pages/portal-role-learning/README.md'));
    assert.ok(files.includes('build-standalone-html.mjs'));
    assert.deepEqual(
      readFileSync(resolve(directory, 'pnpm-lock.yaml')),
      readFileSync(resolve(portable, 'assets/portal-demo/pnpm-lock.yaml')),
    );
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('generated list routes retain their default API prop and opt into the host shell', async () => {
  const parent = temporary();
  try {
    const { directory, files } = createFeature({
      name: 'agreements',
      template: 'workbench-list',
      directory: resolve(parent, 'agreements'),
    });
    const routeSource = readFileSync(resolve(directory, 'routes.ts'), 'utf8');
    const { code } = transformSync(routeSource, { loader: 'ts', format: 'esm' });
    const { createFeatureRoutes } = await import(
      'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
    );
    const api = {};
    const [route] = createFeatureRoutes(api);
    assert.equal(route.path, '/agreements');
    assert.equal(typeof route.component, 'function');
    assert.deepEqual(route.props(), { api });
    assert.deepEqual(createFeatureRoutes(api, { shell: 'host' })[0].props(), {
      api,
      shell: 'host',
    });
    assert.ok(files.includes('pages/workbench-list/ListContent.vue'));
    assert.ok(files.includes('pages/workbench-list/ListFilter.vue'));
    assert.ok(files.includes('pages/workbench-list/README.md'));
    const integration = readFileSync(resolve(directory, 'INTEGRATION.md'), 'utf8');
    assert.match(integration, /createFeatureRoutes\(api, \{ shell: 'host' \}\)/);
    assert.match(integration, /\(pages\/workbench-list\/README.md\)/);
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('both AI workspace routes default to standalone and accept a host shell', async () => {
  const parent = temporary();
  try {
    for (const template of ['ai-assistant-workspace', 'ai-workspace-chat']) {
      const { directory, files } = createFeature({
        name: template,
        template,
        directory: resolve(parent, template),
      });
      const { code } = transformSync(readFileSync(resolve(directory, 'routes.ts'), 'utf8'), {
        loader: 'ts',
        format: 'esm',
      });
      const { createFeatureRoutes } = await import(
        'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
      );
      const api = {};
      assert.deepEqual(createFeatureRoutes(api)[0].props(), {
        api,
        historyNamespace: 'partner-feature-' + template,
        persistHistory: false,
      });
      assert.deepEqual(
        createFeatureRoutes(api, { shell: 'host', persistHistory: true })[0].props(),
        {
          api,
          historyNamespace: 'partner-feature-' + template,
          persistHistory: true,
          shell: 'host',
        },
      );
      assert.ok(files.includes('scaffold/host/WorkbenchHostShell.vue'));
      assert.ok(files.includes(`pages/${template}/README.md`));
    }
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('template query ranks business intent and supplies generator and asset hints for all seven templates', () => {
  const queries = {
    空白工作台: 'blank',
    协议列表: 'workbench-list',
    协议详情页与附件: 'workbench-detail',
    经营看板: 'workbench-dashboard',
    智能问数: 'ai-chat',
    '协议续签 AI 助手工作台': 'ai-assistant-workspace',
    '非协议 AI 工作台与经营看板': 'ai-workspace-chat',
    经营助手: 'ai-workspace-chat',
  };
  for (const [query, id] of Object.entries(queries)) {
    assert.equal(queryTemplates(query).items[0]?.id, id);
  }
  for (const id of Object.keys(FEATURE_TEMPLATES)) {
    const {
      items: [item],
      total,
    } = queryTemplates(id);
    assert.equal(total, 1);
    assert.equal(item.id, id);
    assert.deepEqual(item.requiredSkeleton, FEATURE_TEMPLATES[id].skeletonRequired);
    assert.ok(item.editableFiles.includes(`pages/${id}/Page.vue`));
    assert.ok(item.assetSigs.some((command) => command.includes('assets.mjs show --id')));
  }
  assert.equal(queryTemplates('交易报备表单').total, 0);
  assert.equal(queryTemplates('指标卡').total, 0);
});

test('chat session keeps a private snapshot, separate from bubbles and stable across retry', async () => {
  const { outputFiles } = await build({
    entryPoints: [resolve(skill, 'assets/scaffold/chat/useChatSession.ts')],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const { useChatSession } = await import(
    'data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64')
  );
  const requests = [];
  let releaseFirst;
  const firstBlocked = new Promise((resolve) => {
    releaseFirst = resolve;
  });
  const session = useChatSession({
    async *stream(request) {
      requests.push(structuredClone(request));
      if (requests.length === 1) {
        request.businessSnapshot.records[0].name = 'transport changed it';
        await firstBlocked;
        throw new Error('offline');
      }
      yield { kind: 'text', text: 'reply' };
    },
  });
  const snapshot = { records: [{ name: 'original' }] };
  const context = { aiEnabled: true, mode: 'analysis' };
  const first = session.send('  原始问题  ', context, { businessSnapshot: snapshot });
  snapshot.records[0].name = 'caller changed it';
  context.mode = 'changed';
  releaseFirst();
  await first;
  await session.retry();
  assert.deepEqual(requests[0].businessSnapshot, { records: [{ name: 'original' }] });
  assert.deepEqual(requests[1].businessSnapshot, requests[0].businessSnapshot);
  assert.equal(requests[1].idempotencyKey, requests[0].idempotencyKey);
  assert.notEqual(requests[1].requestId, requests[0].requestId);
  for (const request of requests) {
    assert.equal(request.query, '原始问题');
    assert.deepEqual(request.context, { aiEnabled: true, mode: 'analysis' });
    assert.equal(request.messages[0].content, '原始问题');
    assert.deepEqual(request.messages[0].requestContext, request.context);
    assert.equal(Object.hasOwn(request.messages[0], 'businessSnapshot'), false);
  }
  assert.equal(session.messages.value.filter(({ role }) => role === 'user').length, 1);
  await session.send('旧调用', { aiEnabled: true, mode: '' });
  assert.equal(Object.hasOwn(requests[2], 'businessSnapshot'), false);
});

test('harness and offline preview consume the same generated host baseline', () => {
  const source = readFileSync(resolve(root, 'shared/host/host-baseline.css'), 'utf8');
  for (const file of ['assets/harness/src/styles.css', 'scripts/preview/host-baseline.css']) {
    const generated = readFileSync(resolve(skill, file), 'utf8');
    assert.match(
      generated,
      /^\/\* Generated from shared\/host\/host-baseline.css\. DO NOT EDIT\. \*\//,
    );
    assert.equal(generated.slice(generated.indexOf('\n') + 1), source);
  }
});

test('new Workbench shell and AI workspace pass the Vue consumer guard', () => {
  const guard = resolve(skill, 'scripts/check_vue.mjs');
  for (const directory of ['assets/scaffold/host', 'assets/templates/ai-workspace-chat']) {
    const result = runScript(guard, [resolve(skill, directory)]);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /0 error\(s\), 0 warning\(s\)/);
  }
});

test('a missing Skill declaration preserves null without borrowing package or runtime versions', () => {
  const parent = temporary();
  try {
    const portable = portableSkill(parent);
    unlinkSync(resolve(portable, 'skill.json'));
    writeFileSync(
      resolve(portable, 'package.json'),
      JSON.stringify({
        name: 'partner-ui-vue3',
        version: '99.0.0',
        runtimeVersion: '88.0.0',
      }),
    );
    const result = createFeature({
      name: 'no-declaration',
      skillRoot: portable,
      directory: resolve(parent, 'no-declaration'),
    });
    assert.equal(result.manifest.skillVersion, null);
    assert.ok(
      result.manifest.knownLimits.some((limit) =>
        /No skill.json.*source Skill root.*skillVersion is null/.test(limit),
      ),
    );
    assert.match(readFileSync(resolve(result.directory, 'DELIVERY.md'), 'utf8'), /未声明（null）/);
    assert.equal(
      readFileSync(resolve(result.directory, 'DELIVERY.md'), 'utf8'),
      renderFeatureDelivery(result.manifest),
    );
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('invalid Skill declarations fail without partial output or fallback versions', () => {
  const parent = temporary();
  try {
    const portable = portableSkill(parent);
    const script = resolve(portable, 'scripts/new_feature.mjs');
    const invalid = [
      ['{', /FEATURE_SKILL_DECLARATION_INVALID/],
      [
        JSON.stringify({ name: 'partner-ui-pages', version: '0.1.0' }),
        /FEATURE_SKILL_NAME_INVALID/,
      ],
      ...[null, 1, '', '0.1', 'v0.1.0', '01.1.0', '0.1.0-01', '0.1.0+', '0.1.0\n'].map(
        (version) => [
          JSON.stringify({ name: 'partner-ui-vue3', version, runtimeVersion: '0.1.0' }),
          /FEATURE_SKILL_VERSION_INVALID/,
        ],
      ),
      [
        JSON.stringify({ name: 'partner-ui-vue3', runtimeVersion: '0.1.0' }),
        /FEATURE_SKILL_VERSION_INVALID/,
      ],
    ];
    for (const [index, [declaration, error]] of invalid.entries()) {
      writeFileSync(resolve(portable, 'skill.json'), declaration);
      const destination = resolve(parent, 'invalid-' + index);
      const result = runScript(script, ['invalid-skill', '--out', destination, '--json'], parent);
      assert.equal(result.status, 1);
      assert.match(result.stderr, error);
      assert.equal(result.stdout, '');
      assert.equal(existsSync(destination), false);
      assert.ok(readdirSync(parent).every((name) => !name.includes('staging')));
    }
    writeFileSync(
      resolve(portable, 'skill.json'),
      JSON.stringify({ name: 'partner-ui-vue3', version: '1.2.3-rc.1+build.001' }),
    );
    const result = createFeature({
      name: 'valid-semver',
      skillRoot: portable,
      directory: resolve(parent, 'valid-semver'),
    });
    assert.equal(result.manifest.skillVersion, '1.2.3-rc.1+build.001');
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('package identity comes from verified tarballs and preserves the release claims', () => {
  const identity = readFeaturePackageIdentity();
  const lock = JSON.parse(readFileSync(resolve(root, 'source.lock.json'), 'utf8'));
  for (const entry of identity.packages) {
    const pinned = lock.packages.find((item) => item.name === entry.name);
    assert.equal(entry.source.sha256, pinned.sha256);
    assert.equal(entry.sourceCommit, pinned.sourceCommit);
    assert.equal(entry.version, pinned.version);
    assert.equal(entry.source.scope, 'skill-lock');
    assert.equal(entry.source.copiedToFeature, false);
  }
  assert.equal(
    identity.packages.find((entry) => entry.name === '@workbench/ui-vue3').status
      .targetProductionEligible,
    false,
  );
  assert.deepEqual(
    identity.packages.find((entry) => entry.name === 'huawei-partner-ai-ui').status,
    {},
  );
});
test('unsafe names, unknown templates, existing directories and dangling target symlinks never overwrite', () => {
  const parent = temporary();
  try {
    for (const name of [
      '',
      '..',
      '../escape',
      'a/../b',
      'a\\b',
      'UpperCase',
      '-name',
      'a--b',
      'x$(id)',
      '1name',
      'a'.repeat(65),
    ])
      assert.throws(
        () => createFeature({ name, directory: resolve(parent, 'destination') }),
        /FEATURE_NAME_INVALID/,
      );
    assert.throws(
      () =>
        createFeature({
          name: 'safe',
          template: '../blank',
          directory: resolve(parent, 'destination'),
        }),
      /FEATURE_TEMPLATE_UNKNOWN/,
    );
    const existing = resolve(parent, 'existing');
    mkdirSync(existing);
    writeFileSync(resolve(existing, 'user.txt'), 'preserve');
    assert.throws(
      () => createFeature({ name: 'safe', directory: existing }),
      /FEATURE_DESTINATION_EXISTS/,
    );
    assert.equal(readFileSync(resolve(existing, 'user.txt'), 'utf8'), 'preserve');
    const empty = resolve(parent, 'empty');
    mkdirSync(empty);
    assert.throws(
      () => createFeature({ name: 'safe', directory: empty }),
      /FEATURE_DESTINATION_EXISTS/,
    );
    const dangling = resolve(parent, 'dangling');
    symlinkSync(resolve(parent, 'missing'), dangling);
    assert.throws(
      () => createFeature({ name: 'safe', directory: dangling }),
      /FEATURE_DESTINATION_EXISTS/,
    );
    assert.throws(
      () =>
        createFeature({
          name: 'safe',
          directory: resolve(skill, 'generated-feature'),
        }),
      /FEATURE_DESTINATION_OVERLAPS_SKILL/,
    );
    assert.throws(
      () =>
        createFeature({
          name: 'safe',
          directory: resolve(parent, 'missing-parent/safe'),
        }),
      /ENOENT/,
    );
    assert.ok(readdirSync(parent).every((name) => !name.includes('staging')));
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('standalone CLI runs with only Node, without global tools or Skill root dependencies', () => {
  const parent = temporary();
  try {
    const portable = portableSkill(parent);
    const script = resolve(portable, 'scripts/new_feature.mjs');
    const result = runScript(
      script,
      [
        'standalone-chat',
        '--template',
        'ai-chat',
        '--out',
        resolve(parent, 'standalone-chat'),
        '--json',
      ],
      parent,
    );
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).manifest.feature, 'standalone-chat');
    assert.equal(JSON.parse(result.stdout).manifest.skillVersion, skillVersion);
    assert.equal(existsSync(resolve(portable, 'node_modules')), false);
    const found = runScript(
      resolve(portable, 'scripts/find_icon.mjs'),
      ['告警', '--family', 'status', '--size', '12', '--limit', '2', '--json'],
      parent,
    );
    assert.equal(found.status, 0, found.stderr);
    assert.equal(JSON.parse(found.stdout).results.length, 2);
    for (const tool of [script, resolve(portable, 'scripts/find_icon.mjs')]) {
      const help = runScript(tool, ['--help'], parent);
      assert.equal(help.status, 0, help.stderr);
      assert.match(help.stdout, /Usage:/);
    }
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('bad archive SHA, forged identity and symlinked inputs fail before publishing output', () => {
  const parent = temporary();
  try {
    const portable = portableSkill(parent);
    const lockFile = resolve(portable, 'source.lock.json');
    const lock = JSON.parse(readFileSync(lockFile, 'utf8'));
    const original = JSON.stringify(lock);
    lock.packages[0].sha256 = '0'.repeat(64);
    writeFileSync(lockFile, JSON.stringify(lock));
    assert.throws(
      () =>
        createFeature({
          name: 'bad-sha',
          skillRoot: portable,
          directory: resolve(parent, 'bad-sha'),
        }),
      /FEATURE_ARCHIVE_SHA_MISMATCH/,
    );
    assert.equal(existsSync(resolve(parent, 'bad-sha')), false);
    const wrongVersion = JSON.parse(original);
    wrongVersion.packages[0].version = '99.0.0';
    writeFileSync(lockFile, JSON.stringify(wrongVersion));
    assert.throws(() => readFeaturePackageIdentity(portable), /FEATURE_PACKAGE_IDENTITY_MISMATCH/);
    writeFileSync(lockFile, original);
    const archive = JSON.parse(original).packages[0].tarball;
    unlinkSync(resolve(portable, archive));
    symlinkSync(resolve(root, archive), resolve(portable, archive));
    assert.throws(() => readFeaturePackageIdentity(portable), /FEATURE_ARCHIVE_ESCAPES_VENDOR/);
    unlinkSync(resolve(portable, archive));
    cpSync(resolve(root, archive), resolve(portable, archive));
    const page = resolve(portable, 'assets/templates/blank/Page.vue');
    unlinkSync(page);
    symlinkSync(resolve(parent, 'external-user-file'), page);
    writeFileSync(resolve(parent, 'external-user-file'), 'private sentinel');
    assert.throws(
      () =>
        createFeature({
          name: 'bad-source',
          skillRoot: portable,
          directory: resolve(parent, 'bad-source'),
        }),
      /FEATURE_SOURCE_SYMLINK/,
    );
    assert.equal(existsSync(resolve(parent, 'bad-source')), false);
    assert.ok(readdirSync(parent).every((name) => !name.includes('staging')));
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('concurrent CLI creation publishes one complete tree and refuses the other writer', async () => {
  const parent = temporary();
  try {
    const destination = resolve(parent, 'contended');
    const launch = (template) =>
      new Promise((yes, no) => {
        const child = spawn(
          process.execPath,
          [featureScript, 'contended', '--template', template, '--out', destination],
          { cwd: parent, env: { ...process.env, PATH: '' }, stdio: 'ignore' },
        );
        child.once('error', no);
        child.once('close', (code) => yes(code));
      });
    const codes = await Promise.all([launch('blank'), launch('ai-chat')]);
    assert.deepEqual(codes.sort(), [0, 1]);
    const delivery = JSON.parse(readFileSync(resolve(destination, 'delivery.json'), 'utf8'));
    assert.ok(existsSync(resolve(destination, `pages/${delivery.template}/Page.vue`)));
    assert.equal(readdirSync(resolve(destination, 'pages')).length, 1);
    assert.ok(readdirSync(parent).every((name) => !name.includes('staging')));
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});
test('icon filters use the actual 1205-entry registry and confirmed native dimensions', () => {
  const registry = loadIconRegistry();
  assert.equal(registry.iconCount, 1205);
  const result = findIcons({
    query: '告警',
    family: 'status',
    size: '12x12',
    limit: 2,
  });
  assert.ok(result.total >= 2);
  assert.equal(result.results.length, 2);
  for (const icon of result.results) {
    const actual = registry.icons.find((entry) => entry.key === icon.key);
    assert.equal(icon.native.width, 12);
    assert.equal(icon.native.height, 12);
    assert.equal(icon.family, 'status');
    assert.deepEqual(
      icon.publicBindings,
      actual.components.map((entry) => ({
        publicImport: entry.publicImport,
        props: entry.props,
      })),
    );
  }
  assert.equal(findIcons({ query: 'nonexistent-icon-key-702913' }).results.length, 0);
  assert.equal(findIcons({ limit: 2000 }).results.length, registry.icons.length);
  assert.equal(findIcons({ size: '9999' }).total, 0);
  assert.ok(
    findIcons({ query: '告警 镂空' }).results.every((icon) =>
      (icon.name + icon.alias + icon.key).includes('告警'),
    ),
  );
});
test('icon CLI reports bad filters and never substitutes a guessed icon', () => {
  for (const args of [
    ['--family', 'made-up'],
    ['--size', '-1'],
    ['--size', '1.5'],
    ['--limit', '0'],
    ['--limit', 'NaN'],
    ['--unknown'],
  ])
    assert.equal(runScript(iconScript, args).status, 1);
  const result = runScript(iconScript, ['missing-registry-key-917317', '--json']);
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stdout).results, []);
  const readable = runScript(iconScript, [
    '告警',
    '--family',
    'status',
    '--size',
    '12',
    '--limit',
    '1',
  ]);
  assert.equal(readable.status, 0);
  assert.match(readable.stdout, /import \{ WorkbenchStatusIcon \}/);
  assert.match(readable.stdout, /native=12x12/);
});

test('story controls are opt-in and mounted only in preview', () => {
  const parent = temporary();
  try {
    for (const story of [false, true]) {
      const name = story ? 'guided' : 'plain';
      const directory = resolve(parent, name);
      createFeature({ name, directory, template: 'workbench-multipage', story });
      assert.equal(existsSync(resolve(directory, 'preview-entry/StoryControl.vue')), story);
      const read = file => readFileSync(resolve(directory, file), 'utf8');
      assert.equal(read('preview-entry/dev-entry.ts').includes('StoryControl'), story);
      for (const file of ['index.ts', 'routes.ts', 'pages/workbench-multipage/Page.vue'])
        assert.doesNotMatch(read(file), /StoryControl|演示路线|多页演示工作台|多屏原型/);
      assert.match(read('pages/workbench-multipage/Page.vue'), /<WorkbenchCardGrid>/);
    }
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('multipage story deliveries detect changed framing, default tests and weak assertions', async () => {
  const { storyGate } = await import('../skills/partner-ui-vue3/scripts/story_gate.mjs');
  const parent = temporary();
  try {
    const directory = resolve(parent, 'framed');
    createFeature({ name:'framed', directory, template:'workbench-multipage', story:true });
    const issues = storyGate(directory, [{action:'click',text:'保存草稿'},{action:'expectText',text:'草稿'}]);
    assert.equal(issues.length, 3);
    assert.match(issues.join(' '), /expectRow/);
    assert.match(issues.join(' '), /订单测试/);
    writeFileSync(resolve(directory,'styles/layout.css'), '.feature-page{max-width:1180px}');
    assert.match(storyGate(directory, []).join(' '), /layout.css/);
    assert.match(readFileSync(resolve(directory,'preview-entry/mountStory.ts'),'utf8'),/currentUser.value = user/);
  } finally {
    rmSync(parent,{recursive:true,force:true});
  }
});

test('approval evidence needs an actual identity change and the same record in two states', async()=>{
  const {workflowIssues} = await import('../skills/partner-ui-vue3/scripts/story_gate.mjs');
  const users=['A','B'];
  const init={action:'expectRow',key:'X1',text:'pending'};
  const change=[init,{action:'click',selector:'.story-handle'},{action:'click',text:'B'}];
  assert.equal(workflowIssues(users,[init],true).length,2);
  assert.equal(workflowIssues(users,[...change,init],true).length,1);
  assert.equal(workflowIssues(users,[...change,{...init,key:'X2',text:'done'}],true).length,1);
  assert.deepEqual(workflowIssues(users,[...change,{...init,text:'done'}],true),[]);
  assert.deepEqual(workflowIssues(users,change,false),[]);
});

test('business evidence requires ordered checks, a real reload and the same row', async () => {
  const {planCriteria,evaluateCriteria}=await import('../skills/partner-ui-vue3/scripts/acceptance.mjs');
  const row={action:'expectRow',key:'A01',text:'审批中'};
  const checks=[row,{action:'reload'},row];
  const criteria=[{id:'R',title:'刷新恢复',checks}];
  const plan=planCriteria(criteria,checks,true);
  const result=(p,statuses)=>evaluateCriteria(p,{steps:statuses.map(status=>({status}))})[0].status;
  assert.equal(result(plan,['pass','pass','pass']),'pass');
  assert.equal(result(plan,['pass','fail','pass']),'fail');
  assert.equal(result(plan,['pass']),'not-run');
  assert.equal(result(planCriteria(criteria,[row,row],true),['pass','pass']),'not-run');
  assert.throws(()=>planCriteria([{...criteria[0],checks:[row,checks[1],{...row,key:'B'}]}],checks,true),/reload/);
  assert.throws(()=>planCriteria([{...criteria[0],checks:[{action:'expectText',text:'审批中'}]}],checks),/断言/);
  assert.throws(()=>planCriteria([...criteria,...criteria],checks),/唯一/);
});

test('history alone does not opt into storage or change preview mount', () => {
  const tmp=mkdtempSync(resolve(tmpdir(),'journal-'));
  try {
    const directory=resolve(tmp,'history');
    assert.throws(()=>createFeature({name:'history',directory,persist:true}),/FEATURE_JOURNAL/);
    createFeature({name:'history',directory,template:'workbench-multipage',story:true,history:true});
    assert.ok(existsSync(resolve(directory,'pages/workbench-multipage/mocks/journal.ts')));
    assert.ok(!existsSync(resolve(directory,'pages/workbench-multipage/storyStorage.ts')));
    assert.doesNotMatch(readFileSync(resolve(directory,'preview-entry/mountStory.ts'),'utf8'),/localStorage/);
  } finally { rmSync(tmp,{recursive:true,force:true}); }
});

test('unmodified Portal, story and AI templates pass their own required component checks',async()=>{
  const {checkVueDirectory}=await import('../skills/partner-ui-vue3/scripts/check_vue.mjs');
  const tmp=temporary();
  try {
    for(const template of ['portal-role-learning','workbench-multipage','ai-workspace-chat']){
      const directory=resolve(tmp,template);
      createFeature({name:'example',template,directory,standalone:template==='portal-role-learning',story:template==='workbench-multipage'});
      const issues=checkVueDirectory(directory,{types:true}).findings.filter(f=>f.severity==='error');
      assert.deepEqual(issues,[]);
      if(template==='portal-role-learning'){
        const file=resolve(directory,'pages',template,'Page.vue');
        writeFileSync(file, readFileSync(file,'utf8').replaceAll('PortalFloor','div'));
        assert.ok(checkVueDirectory(directory).findings.some(f=>f.rule==='SKELETON_REQUIRED'));
      }
    }
  } finally {rmSync(tmp,{recursive:true,force:true})}
});

test('typed criteria reject missing workflow stages and require an actual reload', async()=>{
  const {businessPlan,flows}=await import('../skills/partner-ui-vue3/scripts/acceptance.mjs');
  for(const flow of Object.keys(flows)){
    const criteria=flows[flow].map(id=>({id,title:id,checks:[{action:'click',text:id},{action:'expectRecord',selector:'li',key:'D-1',text:id}]}));
    const row=criteria.find(c=>c.id===({approval:'approve',assistant:'complete',booking:'cancel'})[flow]).checks.at(-1);
    criteria.at(-1).checks=[row,{action:'reload'},row];
    const steps=criteria.flatMap(x=>x.checks);
    assert.equal(businessPlan({flow,criteria},steps).length,criteria.length);
    assert.throws(()=>businessPlan({flow,criteria:criteria.slice(1)},steps),/缺少验收条件/);
    assert.throws(()=>businessPlan({flow,criteria:criteria.slice(0,-1)},steps),/reload/);
  }
});

test('detached audit rejects a preview alone and duplicate evidence',async()=>{
  const {auditDelivery,visualIssues}=await import('../skills/partner-ui-vue3/scripts/audit_delivery.mjs');
  const tmp=temporary();
  try{
    assert.ok(auditDelivery(tmp).includes('缺少 project/package.json'));
    const captures=[1,2].map(i=>({file:'step-1440-'+i+'.png'}));
    for(const {file} of captures)writeFileSync(resolve(tmp,file),'identical content');
    assert.match(visualIssues({viewports:[{quality:{issues:[],captures}}]},tmp,1440).join(),/截图重复/);
  }finally{rmSync(tmp,{recursive:true,force:true})}
});

test('a workflow cannot reuse the first click to validate subsequent actions',async()=>{
  const {businessPlan,flows}=await import('../skills/partner-ui-vue3/scripts/acceptance.mjs');
  const criteria=flows.booking.map(id=>({id,title:id,checks:[{action:'expectRecord',selector:'li',key:'1',text:id}]}));
  criteria[0].checks.unshift({action:'click',text:'报名'});
  const row=criteria.at(-2).checks[0];
  criteria.at(-1).checks=[row,{action:'reload'},row];
  assert.throws(()=>businessPlan({flow:'booking',criteria},criteria.flatMap(c=>c.checks)),/conflict.*新操作/);
});

test('audit CLI invoked through a linked directory never exits silently', {skip:process.platform==='win32'},()=>{
  const tmp=mkdtempSync(resolve(tmpdir(),'partner-audit-link-'));
  try {
    symlinkSync(fileURLToPath(new URL('../skills/partner-ui-vue3/scripts/',import.meta.url)),resolve(tmp,'tools'),'dir');
    const child=spawnSync(process.execPath,[resolve(tmp,'tools/audit_delivery.mjs'),tmp],{encoding:'utf8'});
    assert.equal(child.status,1);
    assert.equal(JSON.parse(child.stdout).audit,'incomplete');
  } finally {rmSync(tmp,{recursive:true,force:true})}
});

test('workflow evidence cannot switch records between stages or on reload',async()=>{
  const {businessPlan,flows}=await import('../skills/partner-ui-vue3/scripts/acceptance.mjs');
  for(const flow of Object.keys(flows)){
    const row={action:'expectRecord',selector:'.item',key:'A',text:'已核对'};
    const criteria=flows[flow].map(id=>({id,title:id,checks:[{action:'click',text:id},{...row}]}));
    const check=()=>businessPlan({flow,criteria},criteria.flatMap(c=>c.checks));
    criteria.at(-1).checks=[row,{action:'reload'},row];
    assert.equal(check().length,criteria.length);
    const stage=criteria.find(c=>c.id===({approval:'resubmit',assistant:'duplicate',booking:'cancel'})[flow]);
    stage.checks[1].key='B';
    assert.throws(check,/编号/);
    stage.checks[1].key='A';
    const wrong={...row,key:'B'};
    criteria.at(-1).checks=[wrong,{action:'reload'},wrong];
    assert.throws(check,/最终状态/);
  }
});

test('flow draft lists every stage and cannot certify empty or downgraded evidence', async () => {
  const { flows, requiredFlow } = await import('../skills/partner-ui-vue3/scripts/acceptance.mjs');
  const tmp = temporary();
  try {
    for (const [flow, template] of [['assistant','ai-workspace-chat'],['booking','portal-role-learning'],['approval','workbench-multipage']]) {
      const directory = resolve(tmp, flow);
      const { manifest } = createFeature({ name:'example', template, flow, directory });
      const draft = JSON.parse(readFileSync(resolve(directory, 'criteria.json'),'utf8'));
      assert.equal(manifest.acceptanceFlow, flow);
      assert.deepEqual(draft.criteria.map(c => c.id), flows[flow]);
      assert.throws(() => requiredFlow(draft, flow), /尚缺/);
      const preflight = spawnSync(process.execPath, [resolve(skill,'scripts/deliver_feature.mjs'), '--preflight','--feature',directory], {encoding:'utf8'});
      assert.equal(preflight.status, 1);
      assert.ok(JSON.parse(preflight.stdout).issues.some(msg => msg.includes(flows[flow].join(', '))));
      assert.throws(() => requiredFlow([], flow), /flow/);
      assert.deepEqual(JSON.parse(readFileSync(resolve(directory,'steps.json'),'utf8')), []);
    }
  } finally { rmSync(tmp,{recursive:true,force:true}); }
});

test('repeated operations bind after the previous phase and cannot borrow old actions', async () => {
  const { businessPlan } = await import('../skills/partner-ui-vue3/scripts/acceptance.mjs');
  const click = {action:'click', text:'确认'};
  const row = text => ({action:'expectRecord', selector:'li',key:'x',text});
  const criteria = ['confirm','conflict','cancel','restore'].map(id => ({id,title:id,checks:[click,row(id)]}));
  criteria.push({id:'reload',title:'刷新',checks:[row('restore'),{action:'reload'},row('restore')]});
  const steps = [...criteria.slice(0,4).flatMap(c=>c.checks), ...criteria[4].checks.slice(1)];
  const plan = () => businessPlan({flow:'booking', criteria},steps);
  assert.deepEqual(plan()[3].indexes,[7,8]);
  assert.deepEqual(plan()[4].indexes,[8,9,10]);
  steps[6] = {action:'click',text:'无关操作'};
  assert.deepEqual(plan()[3].missing,click);
});
