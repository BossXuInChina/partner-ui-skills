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
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPinnedPackages, packRoot, json } from './verify-lock.mjs';
import { checkGenerated, writeGenerated } from './generated.mjs';
import { generateAgreementListReferences, generateReferences } from '../shared/format/index.mjs';
import { buildGallery } from './build-gallery.mjs';
import { buildComponentContracts } from './component-contracts.mjs';
import { installGuide } from './install-guide.mjs';
import { generatePortalReferences } from './portal-references.mjs';
import { vue3PreviewAssets } from './vue3-preview-assets.mjs';

const skills = ['partner-ui-vue3', 'partner-ui-review'];
export const vue3Profiles = [
  { name: 'partner-ui-vue3', profile: 'standard', skillDoc: 'SKILL.md' },
  { name: 'partner-ui-vue3-octoagent', profile: 'octoagent', skillDoc: 'SKILL.octoagent.md' },
];
// Self-contained skills that do not consume the locked packages: copied and zipped as-is.
export const standaloneSkills = ['design-requirement-canvas'];
export const distributedSkills = [
  ...vue3Profiles.map((p) => p.name),
  'partner-ui-review',
  ...standaloneSkills,
];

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

  const portalRules = readFileSync(resolve(root, 'shared/portal.md'));
  files.set('shared/references/portal.md', portalRules);

  const componentContracts = buildComponentContracts(root, packages);
  const contracts = JSON.stringify(componentContracts, null, 2) + '\n';
  files.set('shared/references/component-contracts.json', contracts);

  const require = createRequire(resolve(root, 'package.json'));
  const genuiCatalogPath = require.resolve('huawei-partner-ai-ui/genui-catalog.json');
  const genuiCatalog = readFileSync(genuiCatalogPath);
  files.set('shared/references/genui-catalog.json', genuiCatalog);

  for (const skill of skills) {
    for (const name of ['check_vue.mjs', 'tooling.mjs'])
      files.set(
        `skills/${skill}/scripts/${name}`,
        readFileSync(resolve(root, 'shared/static', name)),
      );
    files.set(
      `skills/${skill}/scripts/assets.mjs`,
      readFileSync(resolve(root, 'shared/catalog/assets.mjs')),
    );
    files.set(`skills/${skill}/references/portal.md`, portalRules);
    files.set(`skills/${skill}/references/component-contracts.json`, contracts);
    files.set(`skills/${skill}/references/genui-catalog.json`, genuiCatalog);
  }

  const refs = generateReferences({
    packages: runtimePackages,
    studioBaseURLs: lock.studioBaseURLs,
    searchAliases: JSON.parse(
      readFileSync(resolve(root, 'shared/catalog/search-aliases.json'), 'utf8'),
    ),
  });
  for (const [name, content] of refs) {
    files.set('shared/references/' + name, content);
    for (const skill of skills) files.set(`skills/${skill}/references/${name}`, content);
  }

  const portal = generatePortalReferences(
    portalPackage,
    packages.find((pkg) => pkg.name === '@workbench/ui-vue3'),
  );
  for (const [name, content] of portal.files) files.set('shared/references/' + name, content);
  for (const skill of skills) {
    for (const [name, content] of portal.files)
      files.set(`skills/${skill}/references/${name}`, content);
    const index = JSON.parse(refs.get('quick/index.json'));
    index.entries.push(...portal.entries);
    files.set(`skills/${skill}/references/quick/index.json`, JSON.stringify(index, null, 2) + '\n');
  }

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

function populateLockedSkillDir(root, sourceSkill, targetName, target, lock, profileConfig = null) {
  rmSync(target, { recursive: true, force: true });
  const sourceRoot = resolve(root, 'skills', sourceSkill);
  const declarationsRoot = resolve(sourceRoot, 'scripts/preview-toolchain/declarations');
  cpSync(sourceRoot, target, {
    recursive: true,
    filter: (source) => {
      const base = source.split(/[\\/]/).at(-1);
      if (base === 'dist' && source.startsWith(declarationsRoot)) return true;
      return !packageExcludes.includes(base);
    },
  });
  // Only copy the locked 3 consumer tarballs (exclude legacy partner-ui-pages offline-* archives).
  mkdirSync(resolve(target, 'vendor'), { recursive: true });
  for (const pin of lock.packages) {
    cpSync(resolve(root, pin.tarball), resolve(target, pin.tarball));
  }
  cpSync(resolve(root, 'shared/gallery'), resolve(target, 'assets/studio'), {
    recursive: true,
  });
  mkdirSync(resolve(target, 'scripts'), { recursive: true });
  cpSync(resolve(root, 'gallery/serve.mjs'), resolve(target, 'scripts/serve_studio.mjs'));
  cpSync(resolve(root, 'gallery/serve.mjs'), resolve(target, 'scripts/serve_gallery.mjs'));
  for (const file of ['source.lock.json', 'pnpm-workspace.yaml', 'pnpm-lock.yaml'])
    cpSync(resolve(root, file), resolve(target, file));
  writeFileSync(
    resolve(target, 'package.json'),
    JSON.stringify(maintenanceManifest(root, targetName), null, 2) + '\n',
  );
  if (sourceSkill === 'partner-ui-vue3') {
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
  const baseSkillMeta = json(resolve(root, 'skills', sourceSkill, 'skill.json'));
  const skillMeta = profileConfig
    ? { name: profileConfig.name, version: baseSkillMeta.version, profile: profileConfig.profile }
    : baseSkillMeta;
  writeFileSync(resolve(target, 'skill.json'), JSON.stringify(skillMeta, null, 2) + '\n');
  if (profileConfig && profileConfig.skillDoc !== 'SKILL.md') {
    cpSync(
      resolve(root, 'skills', sourceSkill, profileConfig.skillDoc),
      resolve(target, 'SKILL.md'),
    );
  }
  writeFileSync(resolve(target, 'INSTALL.md'), installGuide(targetName, skillMeta.version));
}

export function packageSkills(root, lock) {
  const dist = resolve(root, 'dist');
  mkdirSync(dist, { recursive: true });

  // Dual-profile packaging for partner-ui-vue3 (standard + octoagent)
  for (const profileConfig of vue3Profiles) {
    const target = resolve(dist, profileConfig.name);
    populateLockedSkillDir(root, 'partner-ui-vue3', profileConfig.name, target, lock, profileConfig);
    zipSkill(dist, profileConfig.name, target, lock);
  }

  // Review skill
  {
    const target = resolve(dist, 'partner-ui-review');
    populateLockedSkillDir(root, 'partner-ui-review', 'partner-ui-review', target, lock);
    zipSkill(dist, 'partner-ui-review', target, lock);
  }

  // Standalone skills (design-requirement-canvas)
  for (const skill of standaloneSkills) {
    const target = resolve(dist, skill);
    rmSync(target, { recursive: true, force: true });
    cpSync(resolve(root, 'skills', skill), target, {
      recursive: true,
      filter: (source) =>
        !packageExcludes.includes(source.split(/[\\/]/).at(-1)) &&
        !/[\\/]tests[\\/]\.out$/.test(source),
    });
    writeFileSync(
      resolve(target, 'INSTALL.md'),
      installGuide(skill, json(resolve(target, 'skill.json')).version),
    );
    zipSkill(dist, skill, target, lock);
  }
}

function zipSkill(dist, skill, target, lock) {
  const files = sortedFiles(target);
  const archive = resolve(dist, skill + '.zip');
  execFileSync(
    process.env.SKILLS_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    [
      '-c',
      'import json,pathlib,sys,zipfile\nr=pathlib.Path(sys.argv[1]);files=json.loads(sys.argv[4]);date=tuple(map(int,sys.argv[3].split("-")))+(0,0,0)\nwith zipfile.ZipFile(sys.argv[2],"w",compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:\n for p in files:\n  i=zipfile.ZipInfo(r.name+"/"+p,date);i.compress_type=zipfile.ZIP_DEFLATED;i.external_attr=0o100644<<16;z.writestr(i,(r/p).read_bytes())',
      target,
      archive,
      lock.buildDate,
      JSON.stringify(files),
    ],
    { stdio: 'pipe' },
  );
}

export async function buildConsumerPack({
  root = packRoot,
  write = false,
  checkOnly = false,
} = {}) {
  const { lock, packages } = loadPinnedPackages(root);
  const files = await candidateFiles(root, lock, packages);
  if (write) writeGenerated(root, files);
  checkGenerated(root, files);
  if (!checkOnly) packageSkills(root, lock);
  return {
    status: 'PASS',
    validationScope: 'locked consumer pack',
    generatedFiles: files.size,
    skills: distributedSkills,
    packaged: !checkOnly,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.some((arg) => !['--write', '--check'].includes(arg)))
    throw new Error('Unknown build option');
  console.log(
    JSON.stringify(
      await buildConsumerPack({
        write: args.includes('--write'),
        checkOnly: args.includes('--check'),
      }),
    ),
  );
}
