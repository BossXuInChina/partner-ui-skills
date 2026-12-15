import { posix } from 'node:path';
import { addSampleReferences } from './portal-samples.mjs';
import ts from 'typescript';

const name = 'huawei-partner-portal-ui';
const titles = {
  PortalSiteLayout: '官网页面壳',
  PortalSiteFooter: '官网页脚',
  PortalFloor: '官网楼层',
  PortalFloorTabs: '楼层页签',
  PortalTierCards: '等级卡片',
  PortalTextAction: '文字操作',
  PortalSearchField: '搜索输入框',
  vPortalCardGlow: '重点卡片流光',
  focusPortalSection: '楼层定位',
  PortalHero: '主视觉横幅',
  PortalQuickLinks: '快捷入口',
  PortalDateStrip: '活动周历',
  PortalSpotlight: '推荐内容',
  PortalMediaRow: '媒体列表项',
  PortalMetaList: '元信息列表',
  PortalFlowRow: '流程节点',
  PortalPageBanner: '栏目横幅',
  PortalFilterPanel: '筛选楼层',
  PortalSubBanner: '子页面横幅',
  PortalSearchBanner: '搜索横幅',
  PortalLinkSections: '分组链接',
  PortalDemoSite: '官网演示页面',
  usePortalValues: 'Portal 取值切换',
};
const primitive = {
  StringConstructor: 'string',
  BooleanConstructor: 'boolean',
  NumberConstructor: 'number',
  ArrayConstructor: 'unknown[]',
  ObjectConstructor: 'object',
};
const idFor = (value) => value.replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase();
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const signature = (node) => node?.getText().trim() ?? null;

function declarationPath(entry) {
  const path = entry?.types;
  if (typeof path !== 'string' || !path.startsWith('./') || path.split('/').includes('..'))
    throw new Error('PORTAL_PUBLIC_TYPES_REQUIRED');
  return 'package/' + path.slice(2);
}

function parseFile(portal, path) {
  const source = ts.createSourceFile(path, portal.readDeclaration(path), ts.ScriptTarget.Latest, true);
  if (source.parseDiagnostics.length) throw new Error('PORTAL_DECLARATION_INVALID: ' + path);
  return source;
}

function members(type) {
  if (!type) return [];
  if (ts.isTypeLiteralNode(type)) return [...type.members];
  if (ts.isIntersectionTypeNode(type)) return type.types.flatMap(members);
  return [];
}

function typeName(type) {
  if (ts.isTypeReferenceNode(type)) return type.typeName.getText();
  if (ts.isImportTypeNode(type)) return type.qualifier?.getText();
  return null;
}

function runtimeProp(member) {
  const fields = new Map(members(member.type).map((node) => [node.name?.text, node.type]));
  const declaredType = fields.get('type');
  const type = declaredType && ts.isFunctionTypeNode(declaredType)
    ? signature(declaredType.type)
    : (primitive[signature(declaredType)] ?? signature(declaredType));
  return {
    type,
    required: signature(fields.get('required')) === 'true',
    declaredDefaultType: signature(fields.get('default')),
  };
}

function typedProps(members) {
  return Object.fromEntries(
    members.filter(ts.isPropertySignature).map((member) => [
      member.name.text,
      { type: signature(member.type), required: !member.questionToken, declaredDefaultType: null },
    ]),
  );
}

function namedMembers(members) {
  return members.filter((node) => node.name?.text).map((node) => ({
    name: node.name.text,
    signature: signature(node.type),
  }));
}

function componentApi(source, variableName) {
  const declaration = source.statements
    .filter(ts.isVariableStatement)
    .flatMap((node) => [...node.declarationList.declarations])
    .find((node) => node.type && typeName(node.type) === 'DefineComponent' &&
      (node.name.getText() === variableName || (variableName === '__VLS_base' && node.name.getText() === '__VLS_export')));
  if (!declaration?.type || typeName(declaration.type) !== 'DefineComponent')
    throw new Error('PORTAL_COMPONENT_TYPES_REQUIRED: ' + source.fileName);
  const args = declaration.type.typeArguments ?? [];
  const first = args[0];
  const runtime = first && typeName(first) === 'ExtractPropTypes';
  // Vue's typed defineProps and defineModel may be merged via local aliases.
  const aliases = new Map(source.statements.filter(ts.isTypeAliasDeclaration)
    .map((node) => [node.name.text, node.type]));
  function propsOf(type, seen = new Set()) {
    if (!type) return [];
    if (ts.isParenthesizedTypeNode(type)) return propsOf(type.type, seen);
    if (ts.isIntersectionTypeNode(type))
      return type.types.flatMap((part) => propsOf(part, seen));
    const name = typeName(type);
    if (name && aliases.has(name)) {
      if (seen.has(name)) throw new Error('PORTAL_CIRCULAR_PROP_TYPE: ' + source.fileName);
      return propsOf(aliases.get(name), new Set([...seen, name]));
    }
    return members(type);
  }
  const propMembers = propsOf(runtime ? first.typeArguments?.[0] : first);
  const props = runtime
    ? Object.fromEntries(
      propMembers.filter(ts.isPropertySignature).map((member) => [member.name.text, runtimeProp(member)]),
    )
    : typedProps(propMembers);
  const events = namedMembers(members(args[7]));
  const slotsType = source.statements.find(
    (node) => ts.isTypeAliasDeclaration(node) && node.name.text === '__VLS_Slots',
  );
  const slots = namedMembers(members(slotsType?.type));
  return { props, events, slots };
}

function workbenchComponentApi(source) {
  const interfaces = new Map(
    source.statements.filter(ts.isInterfaceDeclaration).map((node) => [node.name.text, node.members]),
  );
  const declarations = new Map(
    source.statements.filter(ts.isVariableStatement)
      .filter((node) => node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
      .flatMap((node) => [...node.declarationList.declarations])
      .map((node) => [node.name.getText(), node.type]),
  );
  return (exportName) => {
    const construct = members(declarations.get(exportName)).find(ts.isConstructSignatureDeclaration);
    const emit = members(construct?.type).find((node) => node.name?.text === '$emit');
    const props = interfaces.get(exportName + 'Props');
    const slots = interfaces.get(exportName + 'Slots');
    if (!emit || !props || !slots) throw new Error('PORTAL_ALIAS_TYPES_REQUIRED: ' + exportName);
    const events = members(emit.type).filter(ts.isCallSignatureDeclaration).map((node) => {
      const event = node.parameters[0]?.type;
      if (!event || !ts.isLiteralTypeNode(event) || !ts.isStringLiteral(event.literal))
        throw new Error('PORTAL_ALIAS_EVENT_TYPE_REQUIRED: ' + exportName);
      return { name: event.literal.text, signature: signature(node) };
    });
    return { props: typedProps(props), events, slots: namedMembers(slots) };
  };
}

function pretty(text) {
  return String(text ?? '未在公开类型中声明').replace(/\s+/g, ' ').replaceAll('|', '\\|');
}

function assetMarkdown(asset, portal) {
  const lines = [
    `# ${asset.label} · \`${asset.exportName}\``,
    '',
    `来源包 \`${portal.name}@${portal.version}\`，声明文件 \`${asset.declaration}\`。`,
    '',
    `\`import { ${asset.exportName} } from '${asset.moduleName}'\``,
  ];
  if (asset.aliasOf) {
    lines.push('', `Portal 名字来自 Workbench 导出 \`${asset.aliasOf}\`。`);
    if (asset.workbenchAsset)
      lines.push(`公开 API 和用法沿用 [Workbench 资产说明](../workbench/${asset.workbenchAsset}.md)。`);
    lines.push(`以下类型取自锁定的 \`${asset.apiSource.moduleName}@${asset.apiSource.version}\` 的 \`${asset.apiSource.declaration}\`。`);
  }
  if (asset.signature) lines.push('', `\`${asset.signature}\``);
  if (asset.api?.props) {
    lines.push('', '## Props', '', '| 属性 | 类型 | 必填 | 声明的默认值类型 |', '| --- | --- | --- | --- |');
    for (const [key, prop] of Object.entries(asset.api.props))
      lines.push(`| \`${key}\` | \`${pretty(prop.type)}\` | ${prop.required ? '是' : '否'} | ${pretty(prop.declaredDefaultType)} |`);
  }
  for (const [label, items] of [['事件', asset.api?.events], ['插槽', asset.api?.slots]]) {
    if (!items?.length) continue;
    lines.push('', `## ${label}`, '');
    for (const item of items)
      lines.push(`- \`${item.name}\` · \`${pretty(item.signature)}\``);
  }
  lines.push('', '[Portal 页面规则](../portal.md)', '');
  return lines.join('\n');
}

export function generatePortalReferences(portal, workbench) {
  if (portal.name !== name) throw new Error('PORTAL_LOCK_REQUIRED');
  const root = declarationPath(portal.manifest.exports['.']);
  const rootSource = parseFile(portal, root);
  const rootExports = new Set(rootSource.statements
    .filter(ts.isExportDeclaration)
    .map((node) => node.moduleSpecifier?.text));
  if (!rootExports.has('./portal/index') || !rootExports.has('./workbench'))
    throw new Error('PORTAL_PUBLIC_ENTRY_CHANGED');
  const floors = parseFile(portal, posix.join(posix.dirname(root), 'portal/index.d.ts'));
  const assets = [];
  for (const node of floors.statements.filter(ts.isExportDeclaration)) {
    if (node.isTypeOnly || !node.exportClause || !ts.isNamedExports(node.exportClause)) continue;
    for (const item of node.exportClause.elements) {
      if (item.isTypeOnly) continue;
      const exportName = item.name.text;
      const declaration = posix.join(posix.dirname(floors.fileName), node.moduleSpecifier.text + '.d.ts');
      const source = parseFile(portal, declaration);
      const component = item.propertyName?.text === 'default';
      assets.push({
        id: idFor(exportName),
        exportName,
        label: titles[exportName] ?? exportName,
        kind: component ? 'block' : null,
        category: component
          ? (['PortalSiteLayout', 'PortalSiteFooter'].includes(exportName) ? 'layout' : 'floor')
          : 'helper',
        moduleName: name,
        declaration,
        ...(component ? { api: componentApi(source, '__VLS_base') } : { signature: source.text.trim() }),
      });
    }
  }
  const workbenchAssets = new Map(Object.values(workbench.metadata.components.assets).map(
    (asset) => [asset.publicImport.exportName, asset],
  ));
  const workbenchTypes = declarationPath(workbench.manifest.exports['.']);
  const aliasApi = workbenchComponentApi(parseFile(workbench, workbenchTypes));
  const aliases = parseFile(portal, posix.join(posix.dirname(root), 'workbench.d.ts'));
  for (const node of aliases.statements.filter(ts.isExportDeclaration)) {
    if (node.isTypeOnly || !node.exportClause || !ts.isNamedExports(node.exportClause)) continue;
    for (const item of node.exportClause.elements) {
      const exportName = item.name.text;
      if (item.isTypeOnly || !exportName.startsWith('Portal')) continue;
      if (node.moduleSpecifier?.text !== workbench.name)
        throw new Error('PORTAL_ALIAS_PACKAGE_CHANGED: ' + exportName);
      const aliasOf = item.propertyName?.text ?? exportName;
      const upstream = workbenchAssets.get(aliasOf);
      assets.push({
        id: idFor(exportName),
        exportName,
        label: upstream?.label ?? exportName,
        kind: upstream?.kind ?? 'component',
        category: 'alias',
        moduleName: name,
        declaration: aliases.fileName,
        aliasOf,
        workbenchAsset: upstream?.id ?? null,
        apiSource: { moduleName: workbench.name, version: workbench.version, declaration: workbenchTypes },
        api: aliasApi(aliasOf),
      });
    }
  }
  const demo = declarationPath(portal.manifest.exports['./demo']);
  assets.push({
    id: 'portal-demo-site',
    exportName: 'PortalDemoSite',
    label: titles.PortalDemoSite,
    kind: 'block',
    category: 'demo',
    moduleName: name + '/demo',
    declaration: demo,
    api: componentApi(parseFile(portal, demo), 'PortalDemoSite'),
  });
  assets.sort((a, b) => compare(a.id, b.id));
  if (new Set(assets.map((asset) => asset.id)).size !== assets.length)
    throw new Error('PORTAL_ASSET_ID_DUPLICATE');
  const files = new Map();
  const entries = [];
  for (const asset of assets) {
    const reference = `portal/${asset.id}.md`;
    files.set(reference, assetMarkdown(asset, portal));
    entries.push({
      id: asset.id,
      package: name,
      name: asset.exportName,
      label: asset.label,
      kind: asset.kind,
      summary: asset.category === 'floor' ? 'Portal 官网楼层' :
        asset.category === 'layout' ? 'Portal 官网布局' : null,
      useWhen: [],
      avoidWhen: [],
      quickReference: reference,
      reference,
      exampleStatus: 'declaration-only',
      searchAliases: [...new Set([
        ...(asset.aliasOf ? [asset.aliasOf] : []),
        ...Object.keys(asset.api?.props ?? {}),
        ...(asset.api?.events.map(({ name }) => name) ?? []),
        ...(asset.api?.slots.map(({ name }) => name) ?? []),
      ])],
    });
  }
  files.set('portal/api.json', JSON.stringify({
    schemaVersion: 1,
    package: { name, version: portal.version, sourceCommit: portal.sourceCommit, sha256: portal.sha256 },
    assets,
  }, null, 2) + '\n');
  files.set('portal/index.md', [
    '# Portal 公开组件、楼层与 API',
    '',
    `取自消费锁的 \`${name}@${portal.version}\` 公开声明。共享别名的 API 取自同一消费锁的 Workbench 类型。默认值栏记录声明类型。`,
    '',
    '| 公开入口 | 资产 | 类别 |',
    '| --- | --- | --- |',
    ...assets.map((asset) => `| \`${asset.moduleName}\` | [${asset.label} · ${asset.exportName}](./${asset.id}.md) | ${asset.category} |`),
    '',
  ].join('\n'));
  addSampleReferences(portal, files, entries);
  return { files, entries };
}
