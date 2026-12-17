#!/usr/bin/env node
/** Static feature checks. Parses SFC/TypeScript/CSS ASTs; does not prove runtime data flow. */
import {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { requireProjectTool } from "./tooling.mjs";

const toolProject =
  process.argv[2] && !process.argv[2].startsWith("-")
    ? resolve(process.argv[2])
    : process.cwd();
const bundledTypescript = fileURLToPath(new URL("./preview-toolchain/typescript.cjs", import.meta.url));
const ts = existsSync(bundledTypescript) ? createRequire(import.meta.url)(bundledTypescript) : requireProjectTool("typescript", toolProject);
const { compileStyle, parse } = requireProjectTool(
  "vue/compiler-sfc",
  toolProject,
);

const scriptFile = fileURLToPath(import.meta.url);
const excluded = new Set([
  "node_modules",
  "dist",
  "vendor",
  "mocks",
  "__mocks__",
  "mock",
  "tests",
  "__tests__",
  "test-results",
  "playwright-report",
  ".git",
  ".artifacts",
  ".cache",
  "coverage",
]);
const publicEntries = new Set([
  "huawei-partner-portal-ui",
  "huawei-partner-portal-ui/styles.css",
  "@workbench/ui-vue3",
  "@workbench/ui-vue3/styles.css",
  "huawei-partner-ai-ui",
  "huawei-partner-ai-ui/styles.css",
]);
const packagePath =
  /(?:^|[/\\])(?:@workbench[/\\]ui-vue3|huawei-partner-(?:ai|portal)-ui|packages[/\\]ui-vue3)(?:[/\\]|$)/;
const sourceExtension = /\.(?:vue|[cm]?[jt]sx?|css)$/;
const testFile = /(?:^|[/\\])[^/\\]*\.(?:test|spec)\.[cm]?[jt]sx?$/;
const developmentEntry =
  /(?:^|[/\\])(?:main\.dev|dev-entry|development-entry|dev)\.[cm]?[jt]sx?$/;
const iconComponents =
  /^(?:Workbench(?:System|Status|Empty|File|Pedestal|Scene)?Icon|workbench-(?:(?:system|status|empty|file|pedestal|scene)-)?icon)$/;
const plainString = (node) =>
  node && (ts.isStringLiteralLike(node) ? node.text : undefined);
const propName = (node) =>
  ts.isIdentifier(node) || ts.isStringLiteralLike(node) ? node.text : undefined;
const property = (node) =>
  ts.isPropertyAccessExpression(node)
    ? node.name.text
    : ts.isElementAccessExpression(node)
      ? plainString(node.argumentExpression)
      : undefined;
const unwrap = (node) => {
  while (
    node &&
    (ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isNonNullExpression(node) ||
      ts.isSatisfiesExpression(node))
  )
    node = node.expression;
  return node;
};

const scriptsDir = dirname(scriptFile);
const contractFile = resolve(scriptsDir, "../references/component-contracts.json");
function loadContracts(file = contractFile) {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined;
}
const defaultContracts = loadContracts();
const camel = (value) => value.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
const componentName = (tag) => camel(tag).replace(/^[a-z]/, letter => letter.toUpperCase());
const globalAttributes = new Set(("class style id key ref ref_for ref_key is role tabindex title hidden dir lang slot " +
  "accesskey autofocus contenteditable draggable enterkeyhint inert inputmode nonce part popover " +
  "spellcheck translate autocapitalize exportparts itemid itemprop itemref itemscope itemtype").split(" "));
const nativeEvents = new Set(("click dblclick auxclick contextmenu keydown keyup keypress focus blur focusin focusout input beforeinput " +
  "change submit reset scroll scrollend wheel mouseenter mouseleave mousemove mousedown mouseup mouseover mouseout " +
  "pointerdown pointerup pointermove pointerenter pointerleave pointerover pointerout pointercancel touchstart " +
  "touchmove touchend touchcancel drag dragstart dragenter dragover dragleave dragend drop load error paste copy cut " +
  "compositionstart compositionupdate compositionend animationstart animationend transitionstart transitionend").split(" "));
// Inspect consumer templates, not the DOM rendered inside the public libraries.
const nativeAlternatives = new Map([
  ["button", "Button"], ["select", "Select"], ["table", "Table"],
  ["textarea", "Textarea"], ["input", "Input"], ["dialog", "Modal"],
]);
const roleControls = new Map([
  ["button", "Button"], ["checkbox", "Checkbox"], ["radio", "Radio"],
  ["combobox", "Select"], ["textbox", "Input"], ["dialog", "Modal"],
  ["switch", "Switch"], ["tab", "Tabs"], ["table", "Table"],
]);
const inputControls = new Map([
  ["date", "DatePicker"], ["checkbox", "Checkbox"], ["radio", "Radio"],
  ["submit", "Button"], ["reset", "Button"], ["button", "Button"], ["file", "Upload"],
]);
function checkPublicUi(node, attr, portal, imported, add) {
  const line = node.loc.start.line;
  const gap = node.props.find(p => p.name === "data-pui-gap" || p.arg?.content === "data-pui-gap");
  if (!gap && /^(?:Workbench|Portal)EmptyState$/.test(imported) && attr("type") === "coming-soon")
    add("UI_GAP_INVALID", "公共组件占位请用 data-pui-gap 写明待确认能力。", line);
  if (gap) {
    const detail = gap.type === 6 && gap.value?.content.trim();
    if (!imported || !detail)
      add("UI_GAP_INVALID", "在已导入的公共占位组件上用静态 data-pui-gap 写明缺少的能力。", line);
    else add("UI_GAP", imported + " 占位，待用户确认：" + detail, line, "warning");
  }
  const controlName = imported ?? componentName(node.tag);
  if (controlName === "WorkbenchButton" && /^(取消|Cancel|\{\{\s*[\w$.]+\.cancel\s*\}\})$/i.test(node.children.map(c => c.loc.source).join("").trim()) &&
      (attr("appearance") !== "secondary" || attr("variant") === "dashed") &&
      !node.props.some(p => p.arg?.content === "appearance" && attr("appearance") === undefined))
    add("UI_CANCEL_BUTTON", "独立取消按钮用 appearance=\"secondary\" 默认实线描边。", line);
  if (controlName === "ChatPanel" && typeof attr("error") === "string" && attr("error").trim())
    add("UI_CHAT_ERROR", "ChatPanel 不得常驻错误提示，仅失败当条设置 replyError。", line);
  if (controlName === "WorkbenchCardGrid" && node.props.some(p =>
    ["show-grid","showGrid"].includes(p.arg?.content ?? p.name) &&
    !(p.name === "bind" && p.exp?.content.trim() === "false")))
    add("UI_DEBUG_GRID", "业务交付移除 show-grid，设计辅助线只用于调试。", line);
  if (controlName === "PortalHero") {
    const handler = node.props.find(p=>p.name==="on" && p.arg?.content==="action");
    const condition = node.props.find(p => p.name === "if")?.exp?.content ?? "";
    const when = condition.match(/^\s*([\w$.]+)\s*===?\s*(['"])([^'"]+)\2\s*$/);
    const assignment = handler?.exp?.content.match(/^\s*([\w$.]+)\s*=\s*(['"])([^'"]+)\2\s*;?\s*$/);
    if (when && assignment && when[1] === assignment[1] && when[3] === assignment[3])
      add("UI_HERO_ACTION", "横幅操作仅重复当前状态，请切换目标内容或移除按钮。", line);
    if (handler && /^(?:(?:async\s*)?\([^)]*\)\s*=>\s*(?:\{\s*\}|undefined|void\s+0)|(?:window\.)?document\.)/.test(handler.exp?.content.trim() ?? ""))
      add("UI_HERO_ACTION", "横幅操作请绑定 script 中的有效函数或移除按钮，模板不可直调 document。", line);
  }
  if (/^(?:Portal|Workbench)(?:Input|SearchField|Search)$/.test(controlName)) {
    const model = node.props.find(p => p.name === "model" ||
      (p.name === "bind" && ["modelValue","model-value"].includes(p.arg?.content)))?.exp?.content ?? "";
    const hint = [attr("placeholder"), attr("aria-label"), attr("ariaLabel")].filter(Boolean).join(" ");
    const family = controlName.startsWith("Portal") ? "Portal" : "Workbench";
    const query = /搜索|查询|查找|检索|关键字|关键词|search|query/i.test(hint);
    if (!query && controlName.endsWith("Input") &&
        (attr("type") === "date" || /(?:^|\.)(?:date|\w+Date)(?:\.value)?$/.test(model) ||
         /日期|YYYY[-/]MM[-/]DD/i.test(hint)))
      add("UI_FIELD_ROLE", "日期录入使用 " + family + "DatePicker，不能要求用户手填日期格式。", line);
    if (!query && !controlName.endsWith("Input") &&
        (/(?:^|\.)(?:email|\w+Email)(?:\.value)?$/.test(model) || /(?:输入|填写).*(?:邮箱|电子邮件|e-?mail)/i.test(hint)))
      add("UI_FIELD_ROLE", "邮箱录入使用 " + family + "Input，Search 仅用于检索。", line);
  }
  const tag = node.tag === "component" ? attr("is") : node.tag;
  if (portal && node.tagType === 0 && /^(div|article|section|header)$/.test(tag)) {
    const classes = String(attr("class") ?? "").split(/\s+/);
    const markup = node.loc.source;
    if (classes.some(c=>/(^|[-_])hero$/i.test(c)) && /<h[12]\b/i.test(markup) && !/<PortalHero\b/.test(markup))
      add("PORTAL_BLOCK", "官网主视觉用 PortalHero，标题、说明、媒体与操作通过公开属性或插槽组合。", line);
    if (tag === "article" && node.props.some(p=>p.name==="for") &&
        /<h[2-5]\b/.test(markup) && /<(Portal|Workbench)Button\b/.test(markup) &&
        !/<Portal(?:Media|Information)?Card\b/.test(markup))
      add("PORTAL_BLOCK", "重复图文操作卡用 PortalMediaCard、PortalInformationCard 或 PortalCard 组合。", line);
  }
  if (tag === "svg" && node.children.some(n => n.type === 1 && ["path","polyline","rect","g","circle"].includes(n.tag)))
    add("UI_CUSTOM", "不要手绘控件、图表或图标。先查公开图表和图标，内容插图用已提供的素材。", line);
  if (node.tagType === 0 && /(?:^|\s)pui-custom(?:\s|$)/.test(attr("class") ?? ""))
    add("UI_CUSTOM", "不能以 pui-custom 声明代替组件复用。用公共组件组合或占位。", line);
  if (!tag || !/^[a-z]+$/.test(tag)) return;
  const type = attr("type");
  if (tag === "input" && type === "hidden") return;
  let control = tag === "input" ? inputControls.get(type) ?? "Input" : nativeAlternatives.get(tag);
  if (!control && node.tagType === 0) {
    control = roleControls.get(attr("role"));
    if (!control && ["div","span","a","i"].includes(tag) && !attr("href") &&
        node.props.some(p => p.name === "on" && p.arg?.content === "click" && p.exp?.content.trim()))
      control = "Button";
  }
  if (!control) return;
  const target = control === "Textarea" ? "WorkbenchInput 多行模式或 ChatPanel" :
    (portal ? "Portal" : "Workbench") + control;
  add("NATIVE_SUBSTITUTE", "<" + tag + "> 请先查 " + target +
    "，不满足时组合公共组件。仍缺能力用公共组件占位并标 data-pui-gap，禁止自制控件。", line);
}

const iconGlyph = /[✦★✕✖⚠➔➜]/u;
const shellComponents = new Set(["WorkbenchTopNav", "WorkbenchScrollbar", "WorkbenchFooter", "WorkbenchHostShell"]);

function functionResult(fn) {
  if (!fn || !(ts.isArrowFunction(fn) || ts.isFunctionExpression(fn))) return;
  if (!ts.isBlock(fn.body)) return unwrap(fn.body);
  const returns = fn.body.statements.filter(ts.isReturnStatement);
  return returns.length === 1 ? unwrap(returns[0].expression) : undefined;
}

// Match the module actually selected by import(...).then(m => m.X), including destructuring.
function asyncOrigin(call) {
  const chain = functionResult(call.arguments[0]);
  if (!chain || !ts.isCallExpression(chain) || !ts.isPropertyAccessExpression(chain.expression) ||
      chain.expression.name.text !== "then") return;
  const loader = chain.expression.expression;
  if (!ts.isCallExpression(loader) || loader.expression.kind !== ts.SyntaxKind.ImportKeyword) return;
  const module = plainString(loader.arguments[0]);
  const select = chain.arguments[0];
  const result = functionResult(select);
  const binding = select?.parameters?.[0]?.name;
  if (!module || !result || !binding) return;
  if (ts.isIdentifier(binding) && (ts.isPropertyAccessExpression(result) || ts.isElementAccessExpression(result)) &&
      ts.isIdentifier(result.expression) && result.expression.text === binding.text)
    return { module, member: property(result) };
  if (ts.isObjectBindingPattern(binding) && ts.isIdentifier(result)) {
    const match = binding.elements.find(e => ts.isIdentifier(e.name) && e.name.text === result.text);
    if (match) return { module, member: propName(match.propertyName ?? match.name) };
  }
}

function validateElement(node, contract, parentContract, literal, add) {
  const provided = new Set();
  let spread = false;
  const line = node.loc.start.line;
  function event(name, where) {
    if (!nativeEvents.has(name) && !contract.emits?.some(e => camel(e) === camel(name)))
      add("EMIT_UNKNOWN", contract.exportName + " has no declared event " + name + ".", where, "warning");
  }
  for (const attr of node.props) {
    const directive = attr.type === 7;
    const arg = attr.arg?.isStatic ? attr.arg.content : undefined;
    const where = attr.loc.start.line;
    if (directive && attr.name === "slot") {
      const owner = node.tag === "template" ? parentContract : contract;
      if (arg && owner?.slots?.length && !owner.slots.includes(arg) &&
          !owner.dynamicSlots?.some(p => p.endsWith("*") && arg.startsWith(p.slice(0, -1))))
        add("SLOT_UNKNOWN", owner.exportName + " has no declared slot " + arg + ".", where, "warning");
      continue;
    }
    if (!contract) continue;
    if (directive && attr.name === "on") {
      if (arg) event(arg, where);
      continue;
    }
    if (directive && attr.name !== "model" && attr.name !== "bind") continue;
    if (directive && !arg && (attr.name === "bind" || attr.arg)) {
      spread = true; // Object spreads and dynamic keys can supply required props.
      continue;
    }
    const raw = directive ? arg ?? "modelValue" : attr.name;
    const key = camel(raw);
    if (/^onVnode[A-Z]/.test(key)) continue;
    provided.add(key);
    if (directive && attr.name === "model") event("update:" + key, where);
    const prop = Object.hasOwn(contract.props, key) && contract.props[key];
    if (!prop) {
      if (/^on[A-Z]/.test(key)) event(key[2].toLowerCase() + key.slice(3), where);
      else if (!globalAttributes.has(raw.toLowerCase()) && !/^(aria|data)-/.test(raw))
        add("PROP_UNKNOWN", contract.exportName + " has no declared prop " + raw + ".", where, "warning");
      continue;
    }
    if (!prop.literals?.length) continue;
    const value = directive ? literal(attr) : attr.value?.content;
    if (value !== undefined && !prop.literals.includes(value))
      add("PROP_VALUE", contract.exportName + "." + key + " received " + JSON.stringify(value) +
        ". Allowed: " + prop.literals.map(v => JSON.stringify(v)).join(" | ") + ".", where);
  }
  if (contract && !spread) for (const [name, prop] of Object.entries(contract.props))
    if (prop.required && !provided.has(name))
      add("PROP_REQUIRED", contract.exportName + " requires prop " + name + ".", line);
}

export function loadIconNames(
  file = resolve(dirname(scriptFile), "../references/icons.json"),
) {
  const metadata = JSON.parse(readFileSync(file, "utf8"));
  if (
    !Array.isArray(metadata.icons) ||
    !metadata.version ||
    !metadata.sourceCommit
  )
    throw new Error(
      "ICON_METADATA: expected pinned icons.json with version and sourceCommit",
    );
  return new Set(
    metadata.icons
      .flatMap((icon) => [
        icon.key,
        icon.alias,
        icon.name,
        ...(icon.components ?? []).map((entry) => entry.props?.name),
      ])
      .filter(Boolean),
  );
}

export function checkSource(
  source,
  { file = "Feature.vue", iconNames = new Set(), contracts = defaultContracts, usage } = {},
) {
  const catalog = typeof contracts === "string" ? loadContracts(contracts) : contracts;
  const components = catalog?.components ?? {};
  const findings = [];
  const add = (rule, message, line = 1, severity = "error") =>
    findings.push({ file, line, rule, severity, message });
  const sfc = extname(file) === ".vue";
  const scripts = [];
  const styles = [];
  let template;
  if (sfc) {
    const result = parse(source, { filename: file });
    for (const error of result.errors)
      add(
        "SFC_PARSE",
        typeof error === "string" ? error : error.message,
        error.loc?.start?.line ?? 1,
      );
    const descriptor = result.descriptor;
    for (const block of [descriptor.script, descriptor.scriptSetup].filter(
      Boolean,
    ))
      scripts.push({ text: block.content, line: block.loc.start.line - 1 });
    styles.push(
      ...descriptor.styles.map((block) => ({
        text: block.content,
        line: block.loc.start.line - 1,
      })),
    );
    template = descriptor.template?.ast;
  } else if (extname(file) === ".css") styles.push({ text: source, line: 0 });
  else scripts.push({ text: source, line: 0 });
  const trees = scripts.map((block) => ({
    ...block,
    ast: ts.createSourceFile(
      file + ".ts",
      block.text,
      ts.ScriptTarget.Latest,
      true,
      /\.[jt]sx$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    ),
  }));
  // Module/template names and nested lexical names are separate. Only immutable,
  // unmodified local expressions are traced; this is not interprocedural analysis.
  const moduleScope = { parent: null, kind: "module", bindings: new Map() };
  const nodeScopes = new WeakMap();
  const astOffsets = new WeakMap(trees.map(({ ast, line }) => [ast, line]));
  const relativeFile = file.replaceAll("\\", "/");
  const mockFilename = /(?:^|\/)[^/]*\.mock\.[^/]+$/i;
  const mockContext =
    /(?:^|\/)(?:mock|mocks|__mocks__|tests|__tests__)\//.test(relativeFile) ||
    mockFilename.test(relativeFile) ||
    testFile.test(file) ||
    developmentEntry.test(file);
  // Limit composition rules to business SFCs, never to mock data or the preview shell.
  const portalPage = /(?:^|\/)portal[^/]*\//.test(relativeFile) || /huawei-partner-portal-ui/.test(source);
  const workbenchPage = sfc && !mockContext &&
    !/(?:^|\/)(?:preview-entry|portal[^/]*|ai-[^/]*)\//.test(relativeFile) &&
    !/from\s*['"]huawei-partner-(?:portal|ai)-ui/.test(source) &&
    (/(?:^|\/)workbench-[^/]+\//.test(relativeFile) || /<Workbench[A-Z]|@workbench\/ui-vue3/.test(source));
  const storyCopy = /当前体验角色|本演示不可|模拟身份切换|演示(?:中可直接|说明|路线|视角|范围|日期|控制台|步骤|工作台)|重置演示|重置样例|样例重置|故事控制|本地演示|多屏原型|演示状态已同步/;
  function checkStoryCopy(value, node) {
    if (workbenchPage && typeof value === "string" && storyCopy.test(value))
      add("WB_STORY_COPY", "演示说明、路线、模拟身份和重置请移到 preview-entry 故事控制面板（--story）或 README。", node.loc.start.line);
  }
  const childScope = (parent, kind = "block") => ({
    parent,
    kind,
    bindings: new Map(),
  });
  function declare(scope, name, details = {}) {
    const existing = scope.bindings.get(name);
    if (existing) existing.ambiguous = true;
    else
      scope.bindings.set(name, {
        name,
        scope,
        constant: false,
        written: false,
        ...details,
      });
  }
  function bindingNames(name, scope, details = {}) {
    if (ts.isIdentifier(name)) declare(scope, name.text, details);
    else if (ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name))
      for (const element of name.elements)
        if (ts.isBindingElement(element)) bindingNames(element.name, scope);
  }
  function lookup(name, scope = moduleScope) {
    for (let current = scope; current; current = current.parent)
      if (current.bindings.has(name)) return current.bindings.get(name);
  }
  const scopeOf = (node) => nodeScopes.get(node) ?? moduleScope;
  const stable = (binding) =>
    binding?.constant && !binding.written && !binding.ambiguous;
  function indexTree(node, incoming) {
    let scope = incoming;
    if (ts.isFunctionLike(node)) {
      if (ts.isFunctionDeclaration(node) && node.name)
        declare(incoming, node.name.text);
      scope = childScope(incoming, "function");
      if (ts.isFunctionExpression(node) && node.name)
        declare(scope, node.name.text);
      for (const parameter of node.parameters)
        bindingNames(parameter.name, scope);
    } else if (
      ts.isBlock(node) ||
      ts.isCaseBlock(node) ||
      ts.isCatchClause(node) ||
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node)
    ) {
      scope = childScope(incoming);
      if (ts.isCatchClause(node) && node.variableDeclaration)
        bindingNames(node.variableDeclaration.name, scope);
    }
    nodeScopes.set(node, scope);
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteralLike(node.moduleSpecifier)
    ) {
      const module = node.moduleSpecifier.text;
      const clause = node.importClause;
      if (!clause?.isTypeOnly) {
        if (clause?.name)
          declare(scope, clause.name.text, {
            constant: true,
            module,
            imported: "default",
          });
        if (clause?.namedBindings && ts.isNamespaceImport(clause.namedBindings))
          declare(scope, clause.namedBindings.name.text, {
            constant: true,
            module,
            imported: "*",
          });
        if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings))
          for (const entry of clause.namedBindings.elements)
            if (!entry.isTypeOnly)
              declare(scope, entry.name.text, {
                constant: true,
                module,
                imported: entry.propertyName?.text ?? entry.name.text,
              });
      }
    }
    if (
      ts.isVariableDeclaration(node) &&
      ts.isVariableDeclarationList(node.parent)
    ) {
      const flags = node.parent.flags;
      let target = scope;
      if (!(flags & ts.NodeFlags.BlockScoped))
        while (target.parent && !["function", "module"].includes(target.kind))
          target = target.parent;
      bindingNames(node.name, target, {
        constant: !!(flags & ts.NodeFlags.Const),
        initializer: node.initializer,
      });
    }
    if (ts.isClassDeclaration(node) && node.name)
      declare(scope, node.name.text);
    ts.forEachChild(node, (child) => indexTree(child, scope));
  }
  for (const { ast } of trees) indexTree(ast, moduleScope);
  function markWritten(input, throughMember = false, seen = new Set()) {
    const node = unwrap(input);
    if (!node) return;
    if (ts.isIdentifier(node)) {
      const binding = lookup(node.text, scopeOf(node));
      if (binding && !seen.has(binding)) {
        binding.written = true;
        if (throughMember && binding.initializer)
          markWritten(binding.initializer, true, new Set([...seen, binding]));
      }
    } else if (
      ts.isPropertyAccessExpression(node) ||
      ts.isElementAccessExpression(node)
    )
      markWritten(node.expression, true, seen);
    else if (ts.isArrayLiteralExpression(node))
      for (const element of node.elements) markWritten(element);
    else if (ts.isObjectLiteralExpression(node))
      for (const entry of node.properties) {
        if (ts.isPropertyAssignment(entry)) markWritten(entry.initializer);
        else if (ts.isShorthandPropertyAssignment(entry))
          markWritten(entry.name);
        else if (ts.isSpreadAssignment(entry)) markWritten(entry.expression);
      }
  }
  function indexWrites(node) {
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
      node.operatorToken.kind <= ts.SyntaxKind.LastAssignment
    )
      markWritten(node.left);
    if (
      (ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) &&
      [ts.SyntaxKind.PlusPlusToken, ts.SyntaxKind.MinusMinusToken].includes(
        node.operator,
      )
    )
      markWritten(node.operand);
    if (ts.isDeleteExpression(node)) markWritten(node.expression);
    ts.forEachChild(node, indexWrites);
  }
  for (const { ast } of trees) indexWrites(ast);
  function resolveConstant(input, seen = new Set()) {
    const node = unwrap(input);
    if (!node || !ts.isIdentifier(node)) return node;
    const binding = lookup(node.text, scopeOf(node));
    if (!stable(binding) || !binding.initializer || seen.has(binding))
      return node;
    return resolveConstant(binding.initializer, new Set([...seen, binding]));
  }
  function staticValue(input) {
    const node = resolveConstant(input);
    if (node && ts.isStringLiteralLike(node)) return node.text;
    if (node && ts.isNumericLiteral(node)) return Number(node.text);
    if (
      node &&
      ts.isPrefixUnaryExpression(node) &&
      [ts.SyntaxKind.PlusToken, ts.SyntaxKind.MinusToken].includes(
        node.operator,
      ) &&
      ts.isNumericLiteral(node.operand)
    )
      return (
        Number(node.operand.text) *
        (node.operator === ts.SyntaxKind.MinusToken ? -1 : 1)
      );
  }
  // Only literal strings and frozen, shallow string maps are enumerable.
  // Unknown keys remain unknown unless an explicit literal fallback is provided.
  const unknownIcon = Symbol("unknown-icon-expression");
  function iconValues(input, seen = new Set()) {
    const node = unwrap(input);
    if (!node || seen.has(node)) return new Set([unknownIcon]);
    const next = new Set([...seen, node]);
    if (ts.isStringLiteralLike(node)) return new Set([node.text]);
    if (ts.isIdentifier(node)) {
      const binding = lookup(node.text, scopeOf(node));
      return stable(binding) && binding.initializer
        ? iconValues(binding.initializer, next) : new Set([unknownIcon]);
    }
    if (ts.isConditionalExpression(node))
      return new Set([...iconValues(node.whenTrue, next), ...iconValues(node.whenFalse, next)]);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) {
      const values = iconValues(node.left, next);
      if (!values.has(undefined)) return values;
      values.delete(undefined);
      return new Set([...values, ...iconValues(node.right, next)]);
    }
    if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      const base = resolveConstant(node.expression);
      if (!base || !ts.isCallExpression(base) || base.arguments.length !== 1) return new Set([unknownIcon]);
      const callee = base.expression;
      if (!ts.isPropertyAccessExpression(callee) || callee.name.text !== "freeze" ||
          !ts.isIdentifier(callee.expression) || callee.expression.text !== "Object" ||
          lookup("Object", scopeOf(callee.expression))) return new Set([unknownIcon]);
      const literal = unwrap(base.arguments[0]);
      if (!ts.isObjectLiteralExpression(literal)) return new Set([unknownIcon]);
      const entries = new Map();
      let nullPrototype = false;
      for (const entry of literal.properties) {
        if (!ts.isPropertyAssignment(entry) || entry.name.kind === ts.SyntaxKind.ComputedPropertyName)
          return new Set([unknownIcon]);
        const key = propName(entry.name);
        if (key === "__proto__" && entry.initializer.kind === ts.SyntaxKind.NullKeyword) { nullPrototype = true; continue; }
        const values = iconValues(entry.initializer, next);
        if (!key || key === "__proto__" || values.has(undefined) || values.has(unknownIcon)) return new Set([unknownIcon]);
        entries.set(key, values);
      }
      const keys = ts.isPropertyAccessExpression(node) ? new Set([node.name.text]) : iconValues(node.argumentExpression, next);
      const values = new Set();
      for (const key of keys) {
        if (key === unknownIcon || key === undefined) {
          for (const entry of entries.values()) for (const value of entry) values.add(value);
          values.add(nullPrototype ? undefined : unknownIcon);
        } else for (const value of entries.get(key) ?? [undefined]) values.add(value);
      }
      return values;
    }
    return new Set([unknownIcon]);
  }
  function importOrigin(input, seen = new Set()) {
    const node = unwrap(input);
    if (!node) return;
    if (ts.isCallExpression(node)) {
      const loader = importOrigin(node.expression, seen);
      const autoImported = ts.isIdentifier(node.expression) && node.expression.text === "defineAsyncComponent" &&
        !lookup(node.expression.text, scopeOf(node.expression));
      if (autoImported || (loader?.module === "vue" && loader.member === "defineAsyncComponent")) return asyncOrigin(node);
    }
    if (ts.isIdentifier(node)) {
      const binding = lookup(node.text, scopeOf(node));
      if (!stable(binding) || seen.has(binding)) return;
      if (binding.module)
        return { module: binding.module, member: binding.imported };
      if (binding.initializer)
        return importOrigin(binding.initializer, new Set([...seen, binding]));
    } else if (
      ts.isPropertyAccessExpression(node) ||
      ts.isElementAccessExpression(node)
    ) {
      const base = importOrigin(node.expression, seen);
      if (base && ["*", "default"].includes(base.member))
        return { module: base.module, member: property(node) };
    }
  }
  function importedApi(node, module, members) {
    const origin = importOrigin(node);
    return origin?.module === module && members.includes(origin.member);
  }
  function imported(module, line) {
    if (packagePath.test(module) && !publicEntries.has(module))
      add(
        "IMPORT_BOUNDARY",
        `Use the package public entry instead of ${JSON.stringify(module)}.`,
        line,
      );
    const path = module.replaceAll("\\", "/").split(/[?#]/, 1)[0];
    if (
      (/(?:^|\/)mocks(?:\/|$)/i.test(path) || mockFilename.test(path)) &&
      !mockContext
    )
      add(
        "MOCK_BOUNDARY",
        "Mock imports are allowed only in mocks, tests, or an explicit development entry.",
        line,
      );
  }
  function sanitized(input, seen = new Set()) {
    const node = unwrap(input);
    if (!node) return false;
    if (ts.isIdentifier(node)) {
      const binding = lookup(node.text, scopeOf(node));
      if (!stable(binding) || !binding.initializer || seen.has(binding))
        return false;
      return sanitized(binding.initializer, new Set([...seen, binding]));
    }
    if (ts.isPropertyAccessExpression(node) && node.name.text === "value")
      return sanitized(node.expression, seen);
    if (ts.isConditionalExpression(node))
      return sanitized(node.whenTrue, seen) && sanitized(node.whenFalse, seen);
    if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      if (!ts.isBlock(node.body)) return sanitized(node.body, seen);
      const returns = [];
      function collect(child) {
        if (ts.isFunctionLike(child)) return;
        if (ts.isReturnStatement(child)) returns.push(child);
        else ts.forEachChild(child, collect);
      }
      collect(node.body);
      return (
        returns.length > 0 &&
        returns.every((item) => sanitized(item.expression, seen))
      );
    }
    if (ts.isCallExpression(node)) {
      if (importedApi(node.expression, "dompurify", ["sanitize"])) return true;
      // Vue computed is read-only. A ref's initializer does not establish that
      // its future .value is sanitized; mutable refs intentionally remain unknown.
      if (
        importedApi(node.expression, "vue", ["computed"]) &&
        node.arguments.length === 1
      )
        return sanitized(node.arguments[0], seen);
    }
    return false;
  }
  function expression(text, parentScope = moduleScope) {
    const ast = ts.createSourceFile(
      "expression.ts",
      `const __value = (${text});`,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TS,
    );
    indexTree(ast, childScope(parentScope));
    indexWrites(ast);
    return ast.statements[0]?.declarationList?.declarations[0]?.initializer;
  }
  function globalObject(input) {
    const node = unwrap(input);
    return (
      node &&
      ts.isIdentifier(node) &&
      ["window", "globalThis"].includes(node.text) &&
      !lookup(node.text, scopeOf(node))
    );
  }
  function browserDialog(input, seen = new Set()) {
    const node = unwrap(input);
    if (!node) return false;
    if (ts.isIdentifier(node)) {
      const binding = lookup(node.text, scopeOf(node));
      if (!binding) return ["alert", "confirm", "prompt"].includes(node.text);
      if (stable(binding) && binding.initializer && !seen.has(binding))
        return browserDialog(binding.initializer, new Set([...seen, binding]));
    } else if (
      (ts.isPropertyAccessExpression(node) ||
        ts.isElementAccessExpression(node)) &&
      globalObject(node.expression)
    )
      return ["alert", "confirm", "prompt"].includes(property(node));
    return false;
  }
  const templateProperties = new WeakSet();
  function scriptLine(node, fallback) {
    const ast = node.getSourceFile();
    return (
      ast.getLineAndCharacterOfPosition(node.getStart(ast)).line +
      1 +
      (astOffsets.get(ast) ?? fallback)
    );
  }
  function inspectOptions(input, offset, seen = new Set()) {
    const node = resolveConstant(input);
    if (!node || seen.has(node) || !ts.isObjectLiteralExpression(node)) return;
    seen.add(node);
    for (const entry of node.properties) {
      if (ts.isSpreadAssignment(entry))
        inspectOptions(entry.expression, offset, seen);
      else if (
        (ts.isPropertyAssignment(entry) ||
          ts.isShorthandPropertyAssignment(entry)) &&
        propName(entry.name) === "template"
      ) {
        const value = ts.isPropertyAssignment(entry)
          ? resolveConstant(entry.initializer)
          : resolveConstant(entry.name);
        if (
          value?.kind === ts.SyntaxKind.NullKeyword ||
          value?.kind === ts.SyntaxKind.FalseKeyword ||
          (value &&
            ts.isIdentifier(value) &&
            value.text === "undefined" &&
            !lookup(value.text, scopeOf(value)))
        )
          continue;
        if (!templateProperties.has(entry)) {
          templateProperties.add(entry);
          add(
            "RUNTIME_TEMPLATE",
            "A Vue runtime template option is forbidden; use a precompiled SFC.",
            scriptLine(entry, offset),
          );
        }
      }
    }
  }
  function jsScan(ast, lineOffset) {
    function visit(node) {
      const line = scriptLine(node, lineOffset);
      if (usage && !mockContext) {
        if (ts.isPropertyAssignment(node) && propName(node.name) === "shell" && plainString(node.initializer) === "host")
          usage.host = true;
        if (ts.isIdentifier(node) && !ts.isImportSpecifier(node.parent) && !ts.isVariableDeclaration(node.parent)) {
          const origin = importOrigin(node);
          if (origin && publicEntries.has(origin.module)) usage.names.add(origin.member);
        }
      }
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteralLike(node.moduleSpecifier)
      )
        imported(node.moduleSpecifier.text, line);
      if (ts.isCallExpression(node)) {
        const callee = unwrap(node.expression);
        if (
          (callee.kind === ts.SyntaxKind.ImportKeyword ||
            (ts.isIdentifier(callee) &&
              callee.text === "require" &&
              !lookup("require", scopeOf(callee)))) &&
          node.arguments[0]
        ) {
          const module = staticValue(node.arguments[0]);
          if (typeof module === "string") imported(module, line);
        }
        if (importedApi(callee, "vue", ["compile"]))
          add(
            "RUNTIME_TEMPLATE",
            "Runtime template compilation is forbidden; use precompiled SFCs.",
            line,
          );
        if (
          importedApi(callee, "vue", [
            "defineComponent",
            "createApp",
            "createSSRApp",
          ]) ||
          (ts.isIdentifier(callee) &&
            callee.text === "defineOptions" &&
            !lookup(callee.text, scopeOf(callee)))
        )
          inspectOptions(node.arguments[0], lineOffset);
        if (browserDialog(callee))
          add(
            "BROWSER_DIALOG",
            "Use an accessible package dialog or local feedback instead of a browser dialog.",
            line,
          );
      }
      if (sfc && ts.isExportAssignment(node) && !node.isExportEquals)
        inspectOptions(node.expression, lineOffset);
      if (
        (ts.isPropertyAccessExpression(node) ||
          ts.isElementAccessExpression(node)) &&
        ((ts.isIdentifier(node.expression) &&
          node.expression.text === "PartnerUI" &&
          !lookup("PartnerUI", scopeOf(node.expression))) ||
          (globalObject(node.expression) && property(node) === "PartnerUI"))
      )
        add(
          "PARTNER_GLOBAL",
          "Import package APIs rather than using PartnerUI globals.",
          line,
        );
      ts.forEachChild(node, visit);
    }
    visit(ast);
  }
  for (const { ast, line } of trees) jsScan(ast, line);
  function cleanCssValue(value) {
    return value
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/url\((?:[^()"']|"[^"]*"|'[^']*')*\)/gi, "")
      .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "");
  }
  const namedColors = new Set(
    "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(
      " ",
    ),
  );
  function scanCss(text, offset, inline = false) {
    let result;
    let root;
    try {
      result = compileStyle({
        source: inline ? `.feature-inline{${text}}` : text,
        filename: file,
        id: "feature-rules",
        trim: false,
      });
      if (!result.errors.length) root = result.rawResult?.root;
    } catch (error) {
      add(
        "CSS_PARSE",
        error.reason ?? error.message,
        offset + (error.line ?? 1),
      );
      return;
    }
    for (const error of result.errors)
      add(
        "CSS_PARSE",
        error.reason ?? error.message,
        offset + (error.line ?? 1),
      );
    root?.walkRules((rule) => {
      if (inline) return;
      const selector = rule.selector
        .replace(/\/\*[\s\S]*?\*\//g, "")
        // class attribute values are selector syntax, unlike data-note strings.
        .replace(
          /\[\s*class\s*[~|^$*]?=\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]+))\s*(?:[is]\s*)?\]/gi,
          (_match, double, single, bare) =>
            (double ?? single ?? bare)
              .split(/\s+/)
              .filter(Boolean)
              .map((name) => "." + name)
              .join(""),
        )
        .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "");
      // Match a named, skinned widget, never a plain layout wrapper or a modifier alone.
      if (sfc && !mockContext && !relativeFile.startsWith("preview-entry/") &&
          /\.(?:[\w-]+-)?(?:card|modal|dialog|drawer|btn|button|hero|chat-panel|assistant-panel|metric|kpi)$/.test(selector.trim())) {
        const props = new Set(rule.nodes.filter(n => n.type === "decl").map(n => n.prop));
        if (!portalPage && /(?:^|[.-])(?:metric|kpi)(?:-card)?$/i.test(selector.trim()) &&
            props.has("padding") && props.has("border-radius") &&
            rule.nodes.some(n => n.prop === "border" && !/^(none|0)$/.test(n.value)))
          add("UI_METRIC_CARD", "指标卡请用 WorkbenchMetricCard，外层只负责布局。", offset + rule.source.start.line);
        else if ((props.has("background") || props.has("background-color")) &&
            (props.has("border-radius") || props.has("box-shadow")) && props.has("padding"))
          add("UI_CUSTOM", "自绘外观 " + selector + " 请改用公共卡片、按钮、弹层或助手组件组合。", offset + rule.source.start.line);
      }
      // CSS has already been parsed; inspect class tokens and combinators, not arbitrary file text.
      if (workbenchPage) {
        const declarations = new Map(rule.nodes.filter((item) => item.type === "decl").map((item) => [item.prop, item.value]));
        if (/\.([\w-]+-)?hero\b/i.test(selector) && /gradient\(/.test(declarations.get("background") ?? declarations.get("background-image") ?? ""))
          add("WB_CUSTOM_HERO", "工作台默认使用页面标题与业务操作，复核渐变 Hero 的业务依据。", offset + rule.source.start.line, "warning");
        if (/var\(--wb-color-brand/.test(declarations.get("border-left") ?? "") ||
            (/::before/.test(selector) && declarations.get("height") === "100%" && declarations.get("left") === "0" &&
             /var\(--wb-color-brand/.test(declarations.get("background") ?? "")))
          add("WB_ACCENT_STRIPE", "复核自绘品牌色侧条，状态提示优先用公共组件。", offset + rule.source.start.line, "warning");
      }
      const internal = /\.(?:wb|tr)-[\w-]*/.test(selector);
      const descendant =
        /\.partner-ai(?:[\w.#:[\]=()-]*)(?:\s+(?![,)])|\s*[>+~])/.test(
          selector,
        );
      if (
        internal ||
        descendant ||
        /:deep\s*\([^)]*\.partner-ai\b/.test(selector)
      )
        add(
          "COMPONENT_CSS",
          "Do not target package internals or descendants of .partner-ai; use public APIs and host wrappers.",
          offset + (rule.source?.start?.line ?? 1),
        );
    });
    root?.walkDecls((declaration) => {
      const line = offset + (declaration.source?.start?.line ?? 1);
      if (declaration.important)
        add("IMPORTANT", "!important is forbidden in feature CSS.", line);
      const value = cleanCssValue(declaration.value);
      const colorProperty =
        /(?:color|fill|stroke)$|^(?:background(?:-image)?|border(?:-(?:top|right|bottom|left|block|inline))?|outline|box-shadow|text-shadow|text-decoration|text-emphasis|column-rule|filter)$|^--/i.test(
          declaration.prop,
        );
      const named =
        colorProperty &&
        (value.replace(/--[\w-]+/g, "").match(/\b[a-z]+\b/gi) ?? []).some(
          (word) => namedColors.has(word.toLowerCase()),
        );
      if (
        named ||
        /(?:^|[^\w-])#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(/i.test(
          value,
        )
      )
        add(
          "COLOR_LITERAL",
          "Use Foundation colour tokens instead of literal colours.",
          line,
        );
      if (
        /^(?:margin|padding)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?$|^(?:row-|column-)?gap$/.test(
          declaration.prop,
        )
      ) {
        const dimensions = [...value.matchAll(/(-?\d*\.?\d+)px\b/gi)];
        if (dimensions.some((match) => Number(match[1]) % 4 !== 0))
          add(
            "SPACING_GRID",
            "Feature spacing should be a multiple of 4px; review this value.",
            line,
            "warning",
          );
      }
    });
  }
  for (const style of styles) scanCss(style.text, style.line);
  function scanBoundStyle(input, line, seen = new Set()) {
    const node = resolveConstant(input);
    if (!node || seen.has(node)) return;
    seen.add(node);
    if (ts.isStringLiteralLike(node)) scanCss(node.text, line - 1, true);
    else if (ts.isArrayLiteralExpression(node))
      for (const element of node.elements) scanBoundStyle(element, line, seen);
    else if (ts.isObjectLiteralExpression(node))
      for (const entry of node.properties) {
        if (ts.isSpreadAssignment(entry))
          scanBoundStyle(entry.expression, line, seen);
        else if (
          ts.isPropertyAssignment(entry) ||
          ts.isShorthandPropertyAssignment(entry)
        ) {
          const name = propName(entry.name);
          const value = staticValue(
            ts.isPropertyAssignment(entry) ? entry.initializer : entry.name,
          );
          if (
            name &&
            (typeof value === "string" || typeof value === "number")
          ) {
            const property = name.replace(
              /[A-Z]/g,
              (letter) => "-" + letter.toLowerCase(),
            );
            const css =
              typeof value === "number" &&
              /^(?:margin|padding|gap|row-gap|column-gap)/.test(property)
                ? value + "px"
                : value;
            scanCss(`${property}:${css}`, line - 1, true);
          }
        }
      }
  }
  const templateScopes = new WeakMap();
  const templateAsts = new WeakMap();
  function templateBinding(pattern, scope) {
    const text = pattern.trim().replace(/^\(([\s\S]*)\)$/, "$1");
    const ast = ts.createSourceFile(
      "binding.ts",
      `(${text}) => {}`,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TS,
    );
    const arrow = unwrap(ast.statements[0]?.expression);
    if (arrow && ts.isArrowFunction(arrow))
      for (const parameter of arrow.parameters)
        bindingNames(parameter.name, scope);
  }
  function prepareTemplate(node, parentScope = moduleScope) {
    let scope = parentScope;
    if (node.type === 1) {
      for (const prop of node.props) {
        if (prop.type !== 7 || !prop.exp) continue;
        let pattern;
        if (prop.name === "for")
          pattern = prop.exp.content.split(/\s+(?:in|of)\s+/, 1)[0];
        if (prop.name === "slot") pattern = prop.exp.content;
        if (pattern) {
          if (scope === parentScope) scope = childScope(parentScope);
          templateBinding(pattern, scope);
        }
      }
      for (const prop of node.props)
        if (prop.type === 7 && prop.exp)
          prepareExpression(
            prop,
            prop.exp.content,
            prop.loc.start.line - 1,
            scope,
          );
    }
    if (node.type === 5 && node.content?.content)
      prepareExpression(
        node,
        node.content.content,
        node.loc.start.line - 1,
        scope,
      );
    templateScopes.set(node, scope);
    for (const child of node.children ?? []) prepareTemplate(child, scope);
  }
  function prepareExpression(owner, text, offset, scope) {
    const ast = ts.createSourceFile(
      "template-expression.ts",
      text,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TS,
    );
    astOffsets.set(ast, offset);
    indexTree(ast, childScope(scope));
    indexWrites(ast);
    templateAsts.set(owner, ast);
  }
  function isIcon(tag, scope) {
    const local = tag.includes("-")
      ? tag.replace(/(?:^|-)(\w)/g, (_match, letter) => letter.toUpperCase())
      : tag;
    const binding = lookup(local, scope);
    if (!binding && iconComponents.test(tag)) return true;
    const origin = importOrigin(expression(local, scope));
    return (
      origin?.module === "@workbench/ui-vue3" &&
      iconComponents.test(origin.member)
    );
  }
  function visitTemplate(node, parentContract, insideCard = false) {
    const scope = templateScopes.get(node) ?? moduleScope;
    let contract;
    if (workbenchPage) {
      if (node.type === 2) checkStoryCopy(node.content, node);
      if (node.type === 5) checkStoryCopy(staticValue(expression(node.content.content, scope)), node);
      if (node.type === 1) {
        for (const prop of node.props) {
          if (prop.type === 6 && ["title", "label", "placeholder", "aria-label", "description"].includes(prop.name))
            checkStoryCopy(prop.value?.content, prop);
          if (prop.type === 7 && prop.name === "bind" && prop.exp && ["title", "label", "placeholder", "aria-label", "description"].includes(prop.arg?.content))
            checkStoryCopy(staticValue(expression(prop.exp.content, scope)), prop);
        }
        const tag = componentName(node.tag);
        if (tag === "WorkbenchCard") {
          if (insideCard) add("WB_NESTED_CARD", "卡片内优先用列表、分隔线和字段组，复核嵌套依据。", node.loc.start.line, "warning");
          insideCard = true;
        }
        if (tag !== "WorkbenchCardGrid" && node.children.some((child) => child.type === 1 &&
          /^Workbench(?:Metric)?Card$/.test(componentName(child.tag)) &&
          child.props.some((prop) => prop.name === "for")))
          add("WB_CARD_GRID", "重复排列卡片优先使用 WorkbenchCardGrid。", node.loc.start.line, "warning");
      }
    }
    if (!mockContext && node.type === 2 && iconGlyph.test(node.content))
      add("ICON_UNICODE", "Look up the icon with find_icon.mjs and use WorkbenchIcon or AiIcon.", node.loc.start.line, "warning");
    if (node.type === 1) {
      const local = componentName(node.tag);
      const binding = lookup(local, scope);
      const origin = binding && importOrigin(expression(local, scope));
      const name = origin?.member;
      if (origin && publicEntries.has(origin.module) && Object.hasOwn(components, name) && components[name].package === origin.module)
        contract = components[name];
      else if (!binding && Object.hasOwn(components, local)) contract = components[local];
      if (!mockContext) {
        if (usage && origin && publicEntries.has(origin.module)) usage.names.add(name);
        if (usage && !binding && node.tagType === 1) usage.names.add(local);
        if (usage && origin?.member === "default" && /(?:^|\/)WorkbenchHostShell\.vue$/.test(origin.module))
          usage.names.add("WorkbenchHostShell");
        if (!/(?:^|\/)preview-entry\//.test(relativeFile)) {
          const attr = key => {
            const prop = node.props.find(p => p.name === key ||
              (p.name === "bind" && p.arg?.content === key));
            return prop?.type === 6 ? prop.value?.content :
              prop?.exp ? staticValue(expression(prop.exp.content, scope)) : undefined;
          };
          checkPublicUi(node, attr, portalPage, contract && origin?.member, add);
        }
        validateElement(node, contract, parentContract, attr => staticValue(expression(attr.exp?.content ?? "", scope)), add);
      }
      for (const prop of node.props) {
        const line = prop.loc.start.line;
        if (usage && !mockContext && ((prop.type === 6 && prop.name === "shell" && prop.value?.content === "host") ||
            (prop.name === "bind" && prop.arg?.content === "shell" && staticValue(expression(prop.exp?.content ?? "", scope)) === "host")))
          usage.host = true;
        if (!mockContext && prop.type === 6 && ["label", "title"].includes(prop.name) && iconGlyph.test(prop.value?.content ?? ""))
          add("ICON_UNICODE", "Look up the icon with find_icon.mjs and use WorkbenchIcon or AiIcon.", line, "warning");
        if (prop.type === 6 && prop.name === "style" && prop.value)
          scanCss(prop.value.content, line - 1, true);
        if (
          prop.type === 7 &&
          prop.name === "html" &&
          !sanitized(expression(prop.exp?.content ?? "", scope))
        )
          add(
            "UNSAFE_HTML",
            "v-html requires DOMPurify output or an immutable, unmodified, lexically traceable sanitized binding; unknown values are not considered safe.",
            line,
          );
        if (
          prop.type === 7 &&
          prop.name === "bind" &&
          prop.arg?.content === "style" &&
          prop.exp
        )
          scanBoundStyle(expression(prop.exp.content, scope), line);
        if (templateAsts.has(prop)) jsScan(templateAsts.get(prop), line - 1);
        if (
          isIcon(node.tag, scope) &&
          ((prop.type === 6 && prop.name === "name") ||
            (prop.type === 7 &&
              prop.name === "bind" &&
              prop.arg?.content === "name"))
        ) {
          const values = prop.type === 6
            ? new Set([prop.value?.content])
            : iconValues(expression(prop.exp?.content ?? "", scope));
          for (const value of values) {
            if (typeof value === "string" && !iconNames.has(value))
              add("ICON_REGISTERED", `Unknown icon name ${JSON.stringify(value)} in the pinned icons.json.`, line);
          }
          if (values.has(undefined) || values.has(unknownIcon))
            add("ICON_DYNAMIC", "Dynamic icon names require a frozen registry-backed mapping with an explicit fallback; static analysis cannot enumerate this expression.", line, "warning");
        }
      }
    }
    if (templateAsts.has(node))
      jsScan(templateAsts.get(node), node.loc.start.line - 1);
    for (const child of node.children ?? []) visitTemplate(child, contract, insideCard);
  }
  // Check the public component's role as well as its origin. A repeated row
  // belongs to the list, but a dialog has its own action group.
  function checkActionGroups(parent, repeated = false) {
    let primary = false;
    for (const child of parent.children ?? []) {
      if (child.type !== 1) continue;
      const scope = templateScopes.get(child) ?? moduleScope;
      const local = componentName(child.tag);
      const binding = lookup(local, scope);
      const name = binding ? importOrigin(expression(local, scope))?.member : local;
      const directive = key => child.props.find(p => p.type === 7 && p.name === key);
      const attr = key => child.props.find(p => p.type === 6 && p.name === key ||
        p.name === "bind" && p.arg?.content === key);
      const loop = repeated || !!directive("for");
      if (name === "PortalButton" || name === "WorkbenchButton") {
        const appearance = attr("appearance");
        const expr = appearance?.exp?.content ?? "";
        const value = appearance?.type === 6 ? appearance.value?.content :
          expr ? staticValue(expression(expr, scope)) : undefined;
        const click = child.props.find(p => p.name === "on" && p.arg?.content === "click")?.exp?.content ?? "";
        const filterAction = /\b(?:setFilter\w*|filterBy\w*|selectFilter\w*)\s*\(|\b(?:filters?\.\w+|\w*Filter|filter|category|direction|level|mode)(?:\.value)?\s*=(?!=)/.test(click);
        const selected = expr.includes("?") && /(?:===?|!==?)|\.includes\s*\(/.test(expr);
        // aria-pressed alone also represents save/follow on repeated cards.
        const options = directive("for")?.exp?.content ?? "";
        const filterOptions = /全部|不限|filters?|categories|directions|levels|modes|options/i.test(options);
        if (portalPage && ((loop && filterAction) || (options && (selected || (filterOptions && attr("aria-pressed")))) ||
            (filterAction && (selected || attr("aria-pressed") || /^(?:setFilter|filterBy|selectFilter)/.test(click)))))
          add("PORTAL_BUTTON_FILTER", "筛选项使用 PortalFilterChips 或 PortalFilterPanel，按钮只用于执行动作。", child.loc.start.line);
        // A data-* spread does not change the default appearance. For unknown
        // objects defer to the rendered check instead of guessing the value.
        const maySupplyAppearance = child.props.some(p => {
          if (p.name !== "bind" || p.arg) return false;
          const obj = resolveConstant(expression(p.exp?.content ?? "", scope));
          return !obj || !ts.isObjectLiteralExpression(obj) || obj.properties.some(field =>
            !field.name || ts.isComputedPropertyName(field.name) || field.name.text === "appearance");
        });
        const implicit = !appearance && !maySupplyAppearance;
        if (implicit || value === "primary") {
          const conditional = ["if", "else-if", "else", "show"].some(directive);
          if (loop || primary && !conditional)
            add(portalPage ? "PORTAL_PRIMARY_GROUP" : "UI_PRIMARY_GROUP", "同一操作区默认只留一个强调填充按钮，省略 appearance 也是 primary。重复操作用 secondary 或 text。", child.loc.start.line);
          if (!conditional) primary = true;
        }
      }
      checkActionGroups(child, /^(Portal|Workbench)(Modal|Drawer|Dialog)$/.test(name) ? false : loop);
    }
  }
  if (template) prepareTemplate(template);
  if (template && !mockContext && !/(?:^|\/)preview-entry\//.test(relativeFile))
    checkActionGroups(template);
  if (template) visitTemplate(template);
  return findings.sort(
    (a, b) => a.line - b.line || a.rule.localeCompare(b.rule),
  );
}

const previewOutputSignature = "Generated by partner-ui-vue3 preview_sfc.";
function isGeneratedPreviewDir(directory) {
  const html = resolve(directory, "index.partner-vue3.html");
  if (!existsSync(html)) return false;
  try {
    return (
      lstatSync(html).isFile() &&
      readFileSync(html, "utf8").slice(0, 512).includes(previewOutputSignature)
    );
  } catch {
    return false;
  }
}

const typeScope = "Type check scope: business .ts files (strict + noUncheckedIndexedAccess); full SFC strictTemplates requires host vue-tsc.";
const typeOptions = {
  strict: true, noUncheckedIndexedAccess: true, noFallthroughCasesInSwitch: true,
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"], types: [],
  skipLibCheck: true, noEmit: true, allowImportingTsExtensions: true,
};

function typeFindings(root, files) {
  if (!files.length) return [];
  const declarations = resolve(scriptsDir, "preview-toolchain/declarations");
  const bundled = existsSync(declarations);
  const require = createRequire(import.meta.url);
  const lib = bundled ? resolve(declarations, "typescript-lib") : dirname(require.resolve("typescript"));
  const paths = {};
  const packages = ["vue", "vue-router", "@workbench/ui-vue3", "huawei-partner-ai-ui", "huawei-partner-portal-ui", "@opentiny/tiny-robot", "@opentiny/tiny-robot-kit",
    "@vue/runtime-dom", "@vue/runtime-core", "@vue/reactivity", "@vue/shared", "csstype"];
  const vueRequire = bundled ? undefined : createRequire(require.resolve("vue"));
  const runtimeRequire = bundled ? undefined : createRequire(vueRequire.resolve("@vue/runtime-dom"));
  for (const name of packages) {
    let base;
    if (bundled) base = resolve(declarations, name);
    else if (["@workbench/ui-vue3", "huawei-partner-ai-ui", "huawei-partner-portal-ui"].includes(name))
      base = dirname(dirname(require.resolve(name + "/styles.css")));
    else if (name === "@opentiny/tiny-robot-kit") {
      let dir = dirname(require.resolve(name));
      while (!existsSync(resolve(dir, "package.json"))) dir = dirname(dir);
      base = dir;
    } else {
      const resolver = name === "@vue/runtime-dom" ? vueRequire :
        name.startsWith("@vue/") || name === "csstype" ? runtimeRequire : require;
      base = dirname(resolver.resolve(name + "/package.json"));
    }
    const manifest = JSON.parse(readFileSync(resolve(base, "package.json"), "utf8"));
    paths[name] = [resolve(base, manifest.types ?? manifest.typings ?? manifest.exports?.["."]?.types ?? manifest.main?.replace(/\.[cm]?js$/, ".d.ts"))];
    if (name === "huawei-partner-ai-ui") {
      paths["huawei-partner-ai-ui/parts"] = [resolve(base, "dist-lib/parts.d.ts")];
      paths["huawei-partner-ai-ui/genui"] = [resolve(base, "dist-lib/genui/index.d.ts")];
    }
  }
  for (const name of ["scaffold", "templates"])
    paths["@" + name + "/*"] = [resolve(root, name, "*"), resolve(root, "src", name, "*"),
      resolve(scriptsDir, "../assets", name, "*")];
  paths["@/*"] = [resolve(root, "src", "*")];
  const options = { ...typeOptions, paths };
  const host = ts.createCompilerHost(options);
  host.getDefaultLibLocation = () => lib;
  host.getDefaultLibFileName = (opts) => resolve(lib, ts.getDefaultLibFileName(opts));
  const shim = resolve(root, ".partner-check/vue-shim.d.ts");
  const declaration = "declare module '*.vue' { import type { DefineComponent } from 'vue'; const component: DefineComponent<Record<string, any>, Record<string, any>, any>; export default component; }";
  const getSource = host.getSourceFile.bind(host);
  host.getSourceFile = (path, ...args) => path === shim
    ? ts.createSourceFile(path, declaration, ts.ScriptTarget.Latest)
    : getSource(path, ...args);
  const program = ts.createProgram([...files, shim], options, host);
  const business = new Set(files);
  return ts.getPreEmitDiagnostics(program).filter(d => d.file && business.has(d.file.fileName)).map(d => ({
    file: relative(root, d.file.fileName).replaceAll("\\", "/"),
    line: d.file.getLineAndCharacterOfPosition(d.start ?? 0).line + 1,
    rule: "TS_TYPE", severity: "error",
    message: "TS" + d.code + " " + ts.flattenDiagnosticMessageText(d.messageText, "\n"),
  }));
}

function testHealth(root, directory) {
  const tests = [];
  function collect(current) {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = resolve(current, entry.name);
      if (entry.isFile() && /\.(?:test|spec)\.[^.]+$/.test(entry.name)) tests.push(path);
      if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") collect(path);
    }
  }
  collect(directory);
  const warning = (file, line, rule, message) => ({
    file: relative(root, file).replaceAll("\\", "/"), line, rule, severity: "warning", message,
  });
  if (!tests.length) return [warning(directory, 1, "TEST_DIR_EMPTY", "No .test.* or .spec.* file in __tests__.")];
  const imports = [];
  for (const file of tests.filter(p => /\.(test|spec)\.ts$/.test(p))) {
    const ast = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    for (const node of ast.statements) {
      if (!ts.isImportDeclaration(node)) continue;
      const names = node.importClause?.namedBindings;
      const path = plainString(node.moduleSpecifier);
      if (!names || !ts.isNamedImports(names) || !path?.startsWith(".")) continue;
      const target = ts.resolveModuleName(path, file, typeOptions, ts.sys).resolvedModule?.resolvedFileName;
      if (target && !target.endsWith(".ts")) continue;
      if (!target && /\.(vue|css|json|svg|png)$/.test(path)) continue;
      for (const spec of names.elements) imports.push({ file, target, path, name: (spec.propertyName ?? spec.name).text,
        line: ast.getLineAndCharacterOfPosition(spec.getStart(ast)).line + 1 });
    }
  }
  const targets = [...new Set(imports.map(i => i.target).filter(Boolean))];
  const program = ts.createProgram(targets, { ...typeOptions, noLib: true });
  const checker = program.getTypeChecker();
  const exports = new Map(targets.map(path => {
    const source = program.getSourceFile(path);
    const module = source && checker.getSymbolAtLocation(source);
    return [path, new Set(module ? checker.getExportsOfModule(module).map(s => s.name) : [])];
  }));
  return imports.filter(i => !exports.get(i.target)?.has(i.name)).map(i =>
    warning(i.file, i.line, "TEST_IMPORT_STALE", i.path + " does not export " + i.name + "."));
}

export function checkVueDirectory(
  directory,
  { icons, iconNames = icons ? loadIconNames(icons) : loadIconNames(), contracts = defaultContracts, types = false } = {},
) {
  if (typeof contracts === "string") contracts = loadContracts(contracts) ?? null;
  const root = resolve(directory);
  if (!existsSync(root) || !lstatSync(root).isDirectory())
    throw new Error(`CHECK_DIRECTORY: not a directory: ${root}`);
  const findings = [];
  const usage = { names: new Set(), host: false };
  const delivery = resolve(root, "delivery.json");
  const skeleton = existsSync(delivery) ? JSON.parse(readFileSync(delivery, "utf8")).skeleton : undefined;
  let guideSource = "", multipageSource = "";
  const testDirs = [];
  const business = [];
  let files = 0;
  function scan(current) {
    for (const entry of readdirSync(current, { withFileTypes: true }).sort(
      (a, b) => a.name.localeCompare(b.name),
    )) {
      if (entry.isSymbolicLink()) continue;
      const path = resolve(current, entry.name);
      if (types && entry.isFile() && entry.name.endsWith(".ts") && !testFile.test(path) &&
          !entry.name.endsWith(".mock.ts") && !relative(root, path).split(/[\\/]/).includes("preview")) business.push(path);
      if (entry.isDirectory()) {
        if (entry.name === "__tests__") testDirs.push(path);
        if (
          !excluded.has(entry.name) &&
          !entry.name.startsWith(".") &&
          !isGeneratedPreviewDir(path)
        )
          scan(path);
      } else if (
        sourceExtension.test(entry.name) &&
        !testFile.test(entry.name) &&
        !entry.name.endsWith(".d.ts")
      ) {
        files++;
        const source = readFileSync(path, "utf8");
        if (path === resolve(root, "preview-entry/dev-entry.ts")) guideSource = source;
        if (path === resolve(root, "pages/workbench-multipage/Page.vue")) multipageSource = source;
        findings.push(
          ...checkSource(source, {
            file: relative(root, path).replaceAll("\\", "/"),
            iconNames, contracts, usage: Array.isArray(skeleton?.required) ? usage : undefined,
          }),
        );
      }
    }
  }
  scan(root);
  if (multipageSource && guideSource.includes("伙伴激励申报与审批") &&
      !multipageSource.includes("伙伴激励"))
    findings.push({ file: "preview-entry/dev-entry.ts", line: 1, rule: "WB_STORY_TEMPLATE", severity: "error",
      message: "故事控制仍在讲解默认伙伴激励场景，请替换为当前业务的说明和路线。" });
  if (Array.isArray(skeleton?.required)) {
    const waived = new Set((skeleton.waived ?? []).filter(w => typeof w?.reason === "string" && w.reason.trim()).map(w => w.name));
    for (const name of new Set(skeleton.required))
      if (!usage.names.has(name) && !waived.has(name) && !(usage.host && shellComponents.has(name)))
        findings.push({ file: "delivery.json", line: 1, rule: "SKELETON_REQUIRED", severity: "error",
          message: "Missing required component " + name + "; restore it or document a waiver reason." });
  }
  for (const path of testDirs) findings.push(...testHealth(root, path));
  if (types) findings.push(...typeFindings(root, business));
  return {
    ...(types ? { typeScope } : {}),
    files,
    errors: findings.filter((finding) => finding.severity === "error").length,
    warnings: findings.filter((finding) => finding.severity === "warning")
      .length,
    findings,
  };
}

export function publicUiFindings(directory) {
  return checkVueDirectory(directory).findings.filter(f =>
    ["UI_CANCEL_BUTTON", "UI_CHAT_ERROR", "UI_METRIC_CARD", "UI_DEBUG_GRID", "UI_HERO_ACTION", "UI_PRIMARY_GROUP", "PORTAL_BLOCK", "UI_FIELD_ROLE", "PORTAL_BUTTON_FILTER", "PORTAL_PRIMARY_GROUP", "NATIVE_SUBSTITUTE", "UI_CUSTOM", "UI_GAP", "UI_GAP_INVALID", "SKELETON_REQUIRED"].includes(f.rule));
}

export function requirePublicUi(directory) {
  const findings = publicUiFindings(directory);
  // An unfinished page can be previewed with a partial shell. Full checks still require it.
  const errors = findings.filter(f => f.severity === "error" && f.rule !== "SKELETON_REQUIRED");
  if (errors.length) throw new Error(errors.map(f => f.file + ":" + f.line + " " + f.rule + " " + f.message).join("\n"));
  return findings.filter(f => f.rule === "UI_GAP");
}

function main(args) {
  if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
    console.log(
      "Usage: check_vue.mjs <directory> [--icons <icons.json>] [--types] [--json]\n       check_vue.mjs --help",
    );
    return;
  }
  let directory;
  let icons;
  let json = false;
  let types = false;
  for (let index = 0; index < args.length; index++) {
    if (args[index] === "--icons") {
      icons = args[++index];
      if (!icons) throw new Error("--icons requires a path");
    } else if (args[index] === "--json") json = true;
    else if (args[index] === "--types") types = true;
    else if (args[index].startsWith("-") || directory)
      throw new Error(`Unexpected argument: ${args[index]}`);
    else directory = args[index];
  }
  if (!directory)
    throw new Error(
      "Usage: check_vue.mjs <directory> [--icons <icons.json>] [--types] [--json]",
    );
  const result = checkVueDirectory(directory, { icons, types });
  if (json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const finding of result.findings)
      console.log(
        `${finding.file}:${finding.line}: ${finding.severity} ${finding.rule} ${finding.message}`,
      );
    console.log(
      `Checked ${result.files} source files; ${result.errors} error(s), ${result.warnings} warning(s).`,
    );
    if (types) console.log(typeScope);
  }
  process.exitCode = result.errors ? 1 : 0;
}
if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(resolve(process.argv[1])) === realpathSync(scriptFile)
) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`check_vue: ${error.message}`);
    process.exitCode = 1;
  }
}
