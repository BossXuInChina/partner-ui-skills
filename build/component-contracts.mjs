import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';

const sorted = (values) => [...new Set(values)].sort();
const ordered = (object) =>
  Object.fromEntries(
    Object.keys(object)
      .sort()
      .map((key) => [key, object[key]]),
  );
const internal = /^(?:key|ref|ref_for|ref_key|class|style|onVnode.*|__.*)$/;
const camel = (name) => name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const members = (type) => (type?.isUnion() ? type.types : type ? [type] : []);
const concrete = (type) =>
  members(type).filter((t) => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)));
const stringValues = (type) =>
  concrete(type)
    .filter((t) => t.isStringLiteral())
    .map((t) => t.value);

function shape(checker, type, meta) {
  const parts = concrete(type);
  const literals =
    meta?.enum ??
    (parts.length && parts.every((t) => t.isStringLiteral() || t.isNumberLiteral())
      ? parts.map((t) => t.value)
      : undefined);
  if (literals?.length) return { kind: 'enum', literals };
  function kind(part) {
    if (part.flags & ts.TypeFlags.StringLike) return 'string';
    if (part.flags & ts.TypeFlags.NumberLike) return 'number';
    if (part.flags & ts.TypeFlags.BooleanLike) return 'boolean';
    if (checker.isArrayType(part) || checker.isTupleType(part)) return 'array';
    if (part.getCallSignatures().length) return 'function';
    if (part.flags & ts.TypeFlags.Object) return 'object';
    return 'unknown';
  }
  return {
    kind: parts.length
      ? sorted(parts.map(kind)).reverse().join('|')
      : []
          .concat(meta?.type ?? 'unknown')
          .join('|')
          .toLowerCase(),
  };
}

function extract(checker, symbol, asset, pkg, exportName) {
  const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
  if (!decl) return;
  const type = checker.getTypeOfSymbolAtLocation(symbol, decl);
  const field = (owner, name) => {
    const prop = owner?.getProperty(name);
    return prop && checker.getTypeOfSymbolAtLocation(prop, decl);
  };
  const instances = type.getConstructSignatures().map((s) => s.getReturnType());
  const propTypes = instances.map((i) => field(i, '$props')).filter(Boolean);
  const slots = new Set(asset?.slots ?? []);
  const dynamicSlots = new Set(
    (asset?.slotPatterns ?? []).filter((p) => p.kind === 'prefix').map((p) => p.prefix + '*'),
  );
  const emits = new Set(asset?.events ?? []);
  for (const instance of instances) {
    const slotType = field(instance, '$slots');
    for (const slot of slotType?.getProperties() ?? [])
      if (!internal.test(slot.name)) slots.add(slot.name);
    for (const info of slotType ? checker.getIndexInfosOfType(slotType) : []) {
      if (info.keyType.flags & ts.TypeFlags.TemplateLiteral)
        dynamicSlots.add(info.keyType.texts.join('*'));
    }
    for (const sig of field(instance, '$emit')?.getCallSignatures() ?? []) {
      const param = sig.parameters[0];
      if (param)
        for (const name of stringValues(checker.getTypeOfSymbolAtLocation(param, decl)))
          emits.add(name);
    }
  }
  if (!propTypes.length) {
    const localProps = decl
      .getSourceFile()
      .statements.find(
        (node) =>
          (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) &&
          node.name.text === '__VLS_Props',
      );
    if (localProps) propTypes.push(checker.getTypeAtLocation(localProps));
  }
  if (!propTypes.length) {
    // Generic SFCs can expose a call signature instead of a construct signature.
    const signature = type.getCallSignatures()[0];
    if (asset && signature?.parameters.length)
      propTypes.push(checker.getTypeOfSymbolAtLocation(signature.parameters[0], decl));
  }
  if (!asset && !propTypes.length) return;
  const props = {};
  for (const [key, meta] of Object.entries(asset?.props ?? {}))
    if (!internal.test(key))
      props[key] = { required: !!meta.required, ...shape(checker, undefined, meta) };
  for (const owner of propTypes)
    for (const prop of owner.getProperties()) {
      const key = prop.name;
      // Vue's VNodeProps, renderer hooks and inherited HTMLAttributes are global fallthroughs.
      if (
        internal.test(key) ||
        !prop.declarations?.some(
          (d) => !/[/\\](?:@vue|typescript)[/\\]/.test(d.getSourceFile().fileName),
        )
      )
        continue;
      const value = checker.getTypeOfSymbolAtLocation(prop, decl);
      if (/^on[A-Z]/.test(key) && concrete(value).some((t) => t.getCallSignatures().length)) {
        const event = key[2].toLowerCase() + key.slice(3);
        if (![...emits].some((name) => camel(name) === event)) emits.add(event);
        delete props[key];
      } else {
        const meta = asset?.props?.[key];
        props[key] = {
          required: meta ? !!meta.required : !(prop.flags & ts.SymbolFlags.Optional),
          ...shape(checker, value, meta),
        };
      }
    }
  return {
    package: pkg.name,
    id: asset?.id ?? exportName,
    exportName,
    props: ordered(props),
    emits: sorted(emits),
    slots: sorted(slots),
    dynamicSlots: sorted(dynamicSlots),
  };
}

export function buildComponentContracts(root, packages) {
  const inputs = [...packages]
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
    .map((pkg) => {
      const base = realpathSync(resolve(root, 'node_modules', pkg.name));
      const manifest = JSON.parse(readFileSync(resolve(base, 'package.json'), 'utf8'));
      return { pkg, entry: resolve(base, manifest.types ?? manifest.exports['.'].types) };
    });
  const program = ts.createProgram(
    inputs.map((p) => p.entry),
    {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      strict: true,
      skipLibCheck: true,
      types: [],
    },
  );
  const checker = program.getTypeChecker();
  const components = {};
  for (const { pkg, entry } of inputs) {
    const assets = new Map(
      Object.values(pkg.metadata.components?.assets ?? {}).map((a) => [a.publicImport.exportName, a]),
    );
    const module = checker.getSymbolAtLocation(program.getSourceFile(entry));
    for (const exported of checker.getExportsOfModule(module)) {
      const name = exported.name;
      const symbol =
        exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      if (!(symbol.flags & ts.SymbolFlags.Value) || !/^[A-Z]/.test(name)) continue;
      const contract = extract(checker, symbol, assets.get(name), pkg, name);
      if (contract && !(components[name] && pkg.name === 'huawei-partner-portal-ui'))
        components[name] = contract;
    }
    for (const name of assets.keys())
      if (components[name]?.package !== pkg.name)
        throw new Error('Missing public declaration for ' + name);
  }
  return {
    schemaVersion: 1,
    sources: inputs.map(({ pkg: { name, version, sourceCommit } }) => ({
      name,
      version,
      sourceCommit,
    })),
    components: ordered(components),
  };
}
