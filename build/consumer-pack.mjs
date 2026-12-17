import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { basename, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPinnedPackages, packRoot, json, sha256 } from './verify-lock.mjs';
import { checkGenerated, verifiedStudio, writeGenerated } from './generated.mjs';
import { generateAgreementListReferences, generateReferences } from '../shared/format/index.mjs';
import { buildGallery } from './build-gallery.mjs';
import { buildComponentContracts } from './component-contracts.mjs';
import { installGuide } from './install-guide.mjs';
import { generatePortalReferences } from './portal-references.mjs';
import { vue3PreviewAssets } from './vue3-preview-assets.mjs';
import { distributedSkills, referenceSkills, skillTargets } from './skill-manifest.mjs';
export { distributedSkills, standaloneSkills, vue3Profiles } from './skill-manifest.mjs';

const packageExcludes = [
  'node_modules',
  'dist',
  'test-results',
  'playwright-report',
  '.artifacts',
  '.cache',
  '.git',
  '__pycache__',
  '.DS_Store',
  'vendor',
  'SKILL.octoagent.md',
];

export async function candidateFiles(root, lock, packages) {
  const files = new Map();
  const portalPackage = packages.find((pkg) => pkg.name === 'huawei-partner-portal-ui');
  const runtimePackages = packages.filter((pkg) => pkg !== portalPackage);
  const hostBaseline =
    '/* Generated from shared/host/host-baseline.css. DO NOT EDIT. */\n' +
    readFileSync(resolve(root, 'shared/host/host-baseline.css'), 'utf8');
  for (const path of ['assets/harness/src/styles.css', 'scripts/preview/host-baseline.css'])
    files.set('skills/partner-ui-vue3/' + path, hostBaseline);

  function addSkillFile(path, content) {
    for (const skill of referenceSkills) files.set(`skills/${skill}/${path}`, content);
  }
  function addReference(name, content) {
    files.set('shared/references/' + name, content);
    addSkillFile('references/' + name, content);
  }
  for (const path of ['static/check_vue.mjs', 'static/tooling.mjs', 'catalog/assets.mjs'])
    addSkillFile('scripts/' + basename(path), readFileSync(resolve(root, 'shared', path)));

  const componentContracts = buildComponentContracts(root, packages);
  const require = createRequire(resolve(root, 'package.json'));
  addReference('portal.md', readFileSync(resolve(root, 'shared/portal.md')));
  addReference('component-contracts.json', JSON.stringify(componentContracts, null, 2) + '\n');
  addReference(
    'genui-catalog.json',
    readFileSync(require.resolve('huawei-partner-ai-ui/genui-catalog.json')),
  );

  const refs = generateReferences({
    packages: runtimePackages,
    studioBaseURLs: lock.studioBaseURLs,
    searchAliases: JSON.parse(
      readFileSync(resolve(root, 'shared/catalog/search-aliases.json'), 'utf8'),
    ),
  });
  for (const [name, content] of refs) addReference(name, content);

  const portal = generatePortalReferences(
    portalPackage,
    packages.find((pkg) => pkg.name === '@workbench/ui-vue3'),
  );
  for (const [name, content] of portal.files) addReference(name, content);
  // Only the Vue and review skills include Portal in their search index.
  const index = JSON.parse(refs.get('quick/index.json'));
  index.entries.push(...portal.entries);
  addSkillFile('references/quick/index.json', JSON.stringify(index, null, 2) + '\n');

  for (const [name, content] of generateAgreementListReferences(packages))
    files.set(`skills/partner-ui-vue3/references/${name}`, content);

  for (const [name, content] of await vue3PreviewAssets(root, lock))
    files.set(`skills/partner-ui-vue3/${name}`, content);

  mkdirSync(resolve(root, '.cache'), { recursive: true });
  const galleryDir = mkdtempSync(resolve(root, '.cache/gallery-'));
  try {
    const gallery = await buildGallery({
      root,
      lock,
      packages,
      componentContracts,
      outDir: galleryDir,
    });
    for (const file of gallery.files) {
      const name = relative(galleryDir, file).split('\\').join('/');
      if (!name || name.startsWith('../')) throw new Error('GALLERY_OUTPUT_ESCAPES');
      files.set('shared/gallery/' + name, readFileSync(file));
    }
    files.set(
      'shared/gallery/metrics.json',
      JSON.stringify(
        {
          _generated: 'Generated from source.lock.json and published metadata — do not edit.',
          ...gallery.metrics,
          scope:
            'Uncompressed emitted HTML/CSS/JS/assets for three-library Consumer Studio (split server + standalone single-HTML).',
          sources: packages.map((pkg) => ({
            name: pkg.name,
            version: pkg.version,
            sourceCommit: pkg.sourceCommit,
            sha256: pkg.sha256,
          })),
        },
        null,
        2,
      ) + '\n',
    );
  } finally {
    rmSync(galleryDir, { recursive: true, force: true });
  }
  return files;
}

function sortedFiles(root, prefix = '') {
  return readdirSync(resolve(root, prefix), { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const name = prefix ? prefix + '/' + entry.name : entry.name;
      if (entry.isSymbolicLink()) throw new Error('SKILL_SYMLINK_NOT_SELF_CONTAINED: ' + name);
      return entry.isDirectory() ? sortedFiles(root, name) : [name];
    });
}

function maintenanceManifest(root, name) {
  const original = json(resolve(root, 'package.json'));
  return {
    _generated: 'generated from source.lock.json and the consumer toolchain — do not edit',
    name: name + '-maintenance',
    private: true,
    type: 'module',
    packageManager: original.packageManager,
    engines: original.engines,
    scripts: {},
    dependencies: original.dependencies,
    devDependencies: original.devDependencies,
  };
}

function populateLockedSkillDir(root, skill, target, lock, lite, studio) {
  const { name, source, config } = skill;
  const sourceRoot = resolve(root, 'skills', source);
  const declarationsRoot = resolve(sourceRoot, 'scripts/preview-toolchain/declarations');
  cpSync(sourceRoot, target, {
    recursive: true,
    filter: (path) => {
      const base = basename(path);
      if (base === 'dist' && path.startsWith(declarationsRoot)) return true;
      return !packageExcludes.includes(base);
    },
  });
  mkdirSync(resolve(target, 'vendor'), { recursive: true });
  for (const pin of lock.packages) {
    cpSync(resolve(root, pin.tarball), resolve(target, pin.tarball));
  }
  if (!lite) {
    cpSync(studio, resolve(target, 'assets/studio'), { recursive: true });
  } else if (name === 'partner-ui-review') {
    // An uninstalled SFC project has no local compilers. Include only the static checker inputs.
    const tools = 'scripts/preview-toolchain';
    for (const file of [
      'typescript.cjs',
      'compiler-sfc.cjs',
      'Compiler-NOTICES.txt',
      'TypeScript-LICENSE.txt',
      'TypeScript-NOTICES.txt',
    ]) {
      cpSync(resolve(root, 'skills/partner-ui-vue3', tools, file), resolve(target, tools, file));
    }
  }
  mkdirSync(resolve(target, 'scripts'), { recursive: true });
  for (const script of ['serve_studio.mjs', 'serve_gallery.mjs'])
    cpSync(resolve(root, 'gallery/serve.mjs'), resolve(target, 'scripts', script));
  for (const file of ['source.lock.json', 'pnpm-workspace.yaml', 'pnpm-lock.yaml'])
    cpSync(resolve(root, file), resolve(target, file));
  writeFileSync(
    resolve(target, 'package.json'),
    JSON.stringify(maintenanceManifest(root, name), null, 2) + '\n',
  );
  if (config) {
    if (existsSync(resolve(target, 'assets/scaffold')))
      cpSync(resolve(target, 'assets/scaffold'), resolve(target, 'assets/harness/src/scaffold'), {
        recursive: true,
      });
    const templates = resolve(target, 'assets/templates');
    if (existsSync(templates))
      cpSync(templates, resolve(target, 'assets/harness/src/templates'), {
        recursive: true,
        filter: (source) => source !== resolve(templates, 'portal-role-learning'),
      });
  }
  const metadata = json(resolve(sourceRoot, 'skill.json'));
  const skillMeta = config
    ? { name, version: metadata.version, profile: config.profile }
    : metadata;
  writeFileSync(resolve(target, 'skill.json'), JSON.stringify(skillMeta, null, 2) + '\n');
  if (config && config.skillDoc !== 'SKILL.md')
    cpSync(resolve(sourceRoot, config.skillDoc), resolve(target, 'SKILL.md'));
}

function markLite(target) {
  // Keep the YAML header and skill identity so both IDE and sidebar imports still work.
  const entry = resolve(target, 'SKILL.md');
  const doc = readFileSync(entry, 'utf8');
  const note =
    '> 轻量版。组件查询与页面工作流可直接使用。仅浏览三库 Studio 时，先确认 assets/studio/index.html 存在。缺少时按 INSTALL.md 安装同批 studio.zip，再启动 Studio 或输出其离线链接。';
  if (!/^# .+$/m.test(doc)) throw new Error('SKILL_TITLE_REQUIRED: ' + entry);
  writeFileSync(entry, doc.replace(/^# .+$/m, '$&\n\n' + note));
}

export function packageSkills(root, lock, { lite = false, studio = verifiedStudio(root) } = {}) {
  if (!studio) throw new Error('STUDIO_NOT_PREPARED');
  const dist = resolve(root, lite ? 'dist/lite' : 'dist');
  mkdirSync(dist, { recursive: true });
  for (const skill of skillTargets) {
    const { name, source, standalone } = skill;
    const target = resolve(dist, name);
    rmSync(target, { recursive: true, force: true });
    if (standalone) {
      cpSync(resolve(root, 'skills', source), target, {
        recursive: true,
        filter: (path) =>
          !packageExcludes.includes(basename(path)) && !/[\\/]tests[\\/]\.out$/.test(path),
      });
    } else {
      populateLockedSkillDir(root, skill, target, lock, lite, studio);
      if (lite) markLite(target);
    }
    const { version } = json(resolve(target, 'skill.json'));
    writeFileSync(
      resolve(target, 'INSTALL.md'),
      installGuide(name, version, { lite: lite && !skill.standalone }),
    );
    zipSkill(dist, name, target, skill.archiveEpoch ?? lock.buildDate);
  }
  if (lite) {
    // Archive once, without copying the gallery into any of the three consumer folders.
    zipSkill(dist, 'studio', studio, lock.buildDate);
    const sums = [...distributedSkills, 'studio'].map((name) => {
      const file = name + '.zip';
      return sha256(readFileSync(resolve(dist, file))) + '  ' + file;
    });
    writeFileSync(resolve(dist, 'SHA256SUMS'), sums.join('\n') + '\n');
  }
}

function zipSkill(dist, skill, target, archiveDate) {
  const files = sortedFiles(target);
  const archive = resolve(dist, skill + '.zip');
  execFileSync(
    process.env.SKILLS_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    [
      '-c',
      'import json,pathlib,sys,zipfile\nr=pathlib.Path(sys.argv[1]);files=json.load(sys.stdin.buffer);date=tuple(map(int,sys.argv[3].split("-")))+(0,0,0)\nwith zipfile.ZipFile(sys.argv[2],"w",compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:\n for p in files:\n  i=zipfile.ZipInfo(sys.argv[4]+"/"+p,date);i.compress_type=zipfile.ZIP_DEFLATED;i.external_attr=0o100644<<16;z.writestr(i,(r/p).read_bytes())',
      target,
      archive,
      archiveDate,
      skill,
    ],
    // The complete file list can exceed Windows' command-line length limit.
    { input: JSON.stringify(files) },
  );
}

// Source checkouts rebuild the Studio on first use. Distributed Skills already
// contain the verified static files and never import this build module.
export async function prepareStudio(root = packRoot) {
  const cached = verifiedStudio(root);
  if (cached) return cached;
  const { lock, packages } = loadPinnedPackages(root);
  const files = await candidateFiles(root, lock, packages);
  checkGenerated(root, files);
  return verifiedStudio(root, files);
}

export async function buildConsumerPack({
  root = packRoot,
  write = false,
  checkOnly = false,
  lite = false,
  both = false,
} = {}) {
  const { lock, packages } = loadPinnedPackages(root);
  const files = await candidateFiles(root, lock, packages);
  if (write) writeGenerated(root, files);
  checkGenerated(root, files);
  if (!checkOnly) {
    const studio = verifiedStudio(root, files);
    // CI checks both layouts against a single set of compiled, verified assets.
    for (const profile of both ? [false, true] : [lite])
      packageSkills(root, lock, { lite: profile, studio });
  }
  return {
    status: 'PASS',
    validationScope: 'locked consumer pack',
    generatedFiles: files.size,
    skills: distributedSkills,
    packaged: !checkOnly,
    ...(lite && !checkOnly ? { directory: 'dist/lite', optional: 'studio.zip' } : {}),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.some((arg) => !['--write', '--check', '--lite'].includes(arg)))
    throw new Error('Unknown build option');
  if (args.includes('--lite') && args.length !== 1) throw new Error('Use --lite on its own');
  console.log(
    JSON.stringify(
      await buildConsumerPack({
        lite: args.includes('--lite'),
        write: args.includes('--write'),
        checkOnly: args.includes('--check'),
      }),
    ),
  );
}
