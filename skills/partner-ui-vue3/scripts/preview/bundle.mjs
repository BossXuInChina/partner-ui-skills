import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { compileSfc, localUsageTargets } from './sfc.mjs';

const forward = (path) => path.replaceAll('\\', '/');
const inside = (root, file) => {
  const path = forward(relative(root, file));
  return path !== '..' && !path.startsWith('../') && !isAbsolute(path);
};
function dynamicImportErrors(ts, file, contents, start = { line: 1, column: 1 }) {
  const ast = ts.createSourceFile(file, contents, ts.ScriptTarget.Latest, true);
  const errors = [];
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const argument = node.arguments[0];
      if (!argument || !ts.isStringLiteralLike(argument)) {
        const { line, character } = ast.getLineAndCharacterOfPosition(node.getStart(ast));
        errors.push({
          text: 'Offline dynamic import() needs a literal local path or a supported package',
          location: {
            file,
            line: line + start.line,
            column: character + (line === 0 ? start.column - 1 : 0),
          },
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return errors;
}

function runtimeShim(index, names, specifier, debug) {
  const module = `globalThis.__PUIVue3Runtime.m${index}`;
  return names
    .map((name, i) => {
      let value = `${module}[${JSON.stringify(name)}]`;
      if (specifier === 'vue-router' && name === 'createWebHistory')
        value = `() => ${module}.createWebHashHistory()`;
      if (specifier === 'vue' && ['createApp', 'createSSRApp'].includes(name)) {
        value = `(...args) => {
          const app = ${value}(...args);
          app.config.errorHandler = (error, instance, info) => globalThis.__puiPreviewError?.(error, info);
          ${debug ? 'app.config.warnHandler = (msg, instance, trace) => globalThis.__puiPreviewWarn?.(msg, trace);' : ''}
          return app;
        }`;
      }
      return `const b${i} = ${value}; export { b${i} as ${JSON.stringify(name)} };`;
    })
    .join('\n');
}

function compilerFileSystem(ts, declarations, aliases) {
  // TypeScript's Node resolution can find the shipped declarations from any
  // standalone source directory without installing or writing node_modules.
  const roots = [
    ...Object.entries(declarations).map(([name, path]) => [name + '/', path]),
    ...Object.entries(aliases).filter(([, path]) => path),
  ];
  const original = (file) => {
    const key = forward(file).split('/node_modules/').at(-1);
    if (key === forward(file)) return file;
    const target = roots.find(([prefix]) => key.startsWith(prefix));
    return target ? resolve(target[1], key.slice(target[0].length)) : file;
  };
  return {
    fileExists: (file) => ts.sys.fileExists(original(file)),
    readFile: (file) => ts.sys.readFile(original(file)),
    realpath: (file) => ts.sys.realpath(original(file)),
  };
}

export async function bundlePreview({ root, skill, entry, tags, tools, mode }) {
  const debug = mode === 'debug';
  const environment = debug ? 'development' : 'production';
  const { esbuild, compiler, ts, runtime } = tools;
  compiler.registerTS(() => ts);
  const files = new Set();
  const parts = new Map();
  const styles = new Set(runtime.manifest.styles);
  const modules = new Map(
    Object.entries(runtime.manifest.modules).map(([name, exports], index) => [
      name,
      runtimeShim(index, exports, name, debug),
    ]),
  );
  const aliases = Object.fromEntries(
    ['scaffold', 'templates'].map((name) => [
      '@' + name + '/',
      [resolve(root, 'src', name), resolve(root, name), resolve(skill, 'assets', name)].find(
        existsSync,
      ),
    ]),
  );
  aliases['@/'] = existsSync(resolve(root, 'src')) ? resolve(root, 'src') : root;
  const compilerFs = compilerFileSystem(ts, tools.declarations, aliases);
  const allowedRoots = [
    root,
    ...Object.values(aliases)
      .filter(Boolean)
      .map((path) => realpathSync(path)),
  ];
  const acceptsUsage = localUsageTargets(compiler, (importer, specifier) => {
    const alias = Object.entries(aliases).find(
      ([prefix, path]) => path && specifier.startsWith(prefix),
    );
    const file = alias
      ? resolve(alias[1], specifier.slice(alias[0].length))
      : resolve(dirname(importer), specifier);
    if (!statSync(file, { throwIfNoEntry: false })?.isFile()) return;
    const real = realpathSync(file);
    return allowedRoots.some((path) => inside(path, real)) ? real : undefined;
  });
  const label = (file) => {
    if (inside(root, file)) return forward(relative(root, file));
    const match = Object.entries(aliases).find(([, path]) => path && inside(path, file));
    return match ? match[0] + forward(relative(match[1], file)) : forward(relative(root, file));
  };
  const error = (text) => ({ errors: [{ text }] });
  const plugin = {
    name: 'partner-vue3-preview',
    setup(build) {
      build.onResolve({ filter: /^pui-sfc-(style|template)$/ }, (args) => {
        if (!parts.has(args.importer)) return error('SFC virtual part used outside a compiled SFC');
        return { path: args.importer, namespace: args.path };
      });
      build.onLoad({ filter: /.*/, namespace: 'pui-sfc-style' }, (args) => ({
        contents: parts.get(args.path).style,
        loader: 'css',
        resolveDir: dirname(args.path),
      }));
      build.onLoad({ filter: /.*/, namespace: 'pui-sfc-template' }, (args) => ({
        contents: parts.get(args.path).template,
        loader: 'ts',
        resolveDir: dirname(args.path),
      }));
      build.onLoad({ filter: /.*/, namespace: 'pui-runtime' }, (args) => ({
        contents: modules.get(args.path) ?? '',
        loader: 'js',
      }));
      build.onResolve({ filter: /.*/ }, async (args) => {
        if (args.pluginData === 'resolve-local') return;
        const specifier = args.path;
        if (modules.has(specifier) || styles.has(specifier)) {
          return { path: specifier, namespace: 'pui-runtime' };
        }
        if (args.kind === 'url-token' && specifier.startsWith('data:')) return;
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(specifier)) {
          return error(
            'External module or CSS resource is unavailable in offline preview: ' + specifier,
          );
        }
        const alias = Object.entries(aliases).find(([prefix]) => specifier.startsWith(prefix));
        if (
          alias ||
          specifier.startsWith('.') ||
          isAbsolute(specifier) ||
          args.kind === 'url-token' ||
          args.kind === 'import-rule'
        ) {
          const local = alias?.[1]
            ? resolve(alias[1], specifier.slice(alias[0].length))
            : specifier;
          const resolved = await build.resolve(local, {
            resolveDir: args.resolveDir,
            kind: args.kind,
            pluginData: 'resolve-local',
          });
          if (
            resolved.path &&
            !allowedRoots.some((directory) => inside(directory, realpathSync(resolved.path)))
          ) {
            return error('Local import is outside the preview source directories: ' + specifier);
          }
          return { ...resolved, pluginData: undefined };
        }
        return error('Unsupported offline package import: ' + specifier);
      });
      build.onLoad({ filter: /\.(?:vue|[cm]?[jt]s|css|json)$/ }, (args) => {
        files.add(args.path);
        const relativeFile = label(args.path);
        if (args.path.endsWith('.vue')) {
          const compiled = compileSfc({
            compiler,
            file: args.path,
            label: relativeFile,
            tags,
            isProd: !debug,
            checkImports: (source, start) => dynamicImportErrors(ts, relativeFile, source, start),
            acceptsUsage: (specifier) => acceptsUsage(args.path, specifier),
            parts,
            fs: compilerFs,
          });
          if (compiled.errors) return compiled;
          const { tips, ...output } = compiled;
          return { ...output, warnings: tips, resolveDir: dirname(args.path) };
        }
        if (/\.[cm]?[jt]s$/.test(args.path)) {
          const contents = readFileSync(args.path, 'utf8');
          return {
            contents,
            errors: dynamicImportErrors(ts, relativeFile, contents),
            loader: /ts$/.test(args.path) ? 'ts' : 'js',
            resolveDir: dirname(args.path),
          };
        }
        // Use esbuild's CSS/JSON loaders and CSS url() resolver.
      });
    },
  };
  const result = await esbuild.build({
    absWorkingDir: root,
    stdin: {
      contents: entry.source,
      sourcefile: 'preview-entry.ts',
      resolveDir: root,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    outfile: 'preview-data.js',
    write: false,
    minify: true,
    legalComments: 'none',
    logLevel: 'silent',
    logLimit: 0,
    resolveExtensions: ['.ts', '.js', '.vue', '.json', '.css', '.mjs', '.mts', '.cjs', '.cts'],
    loader: Object.fromEntries(
      [
        'png',
        'jpg',
        'jpeg',
        'svg',
        'gif',
        'webp',
        'avif',
        'ico',
        'woff',
        'woff2',
        'ttf',
        'otf',
      ].map((extension) => ['.' + extension, 'dataurl']),
    ),
    define: {
      'process.env.NODE_ENV': JSON.stringify(environment),
      'import.meta.env': JSON.stringify({
        DEV: debug,
        PROD: !debug,
        MODE: environment,
        SSR: false,
        BASE_URL: './',
      }),
    },
    plugins: [plugin],
  });
  const data = result.outputFiles.find((file) => file.path.endsWith('.js')).text;
  return {
    // The bundled ESM has no exports or external imports. An async classic-script
    // wrapper keeps top-level await while avoiding file:// module requests.
    js: `(async () => {\n${data}\n})().catch(globalThis.__puiPreviewError);\n`,
    css: result.outputFiles.find((file) => file.path.endsWith('.css'))?.text ?? '',
    files: files.size,
    warnings: result.warnings,
  };
}
