#!/usr/bin/env node
import { spawn } from 'node:child_process';
import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const usage =
  'node scripts/preview_verify.mjs --html <path> [--steps <steps.json>] [--primary 1440|1280] [--out <report.json>] [--browser <exe>] [--screenshot <dir>] [--timeout <ms>] [--allow-vue-warnings] [--json]';
const viewports = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
];
const defaultTimeout = 15_000;

function executable(file) {
  try {
    accessSync(file, process.platform === 'win32' ? constants.F_OK : constants.X_OK);
    if (statSync(file).isFile()) return realpathSync(file);
  } catch {
    // Continue searching other installation paths.
  }
}

function resolveExecutable(command) {
  if (command.includes('/') || command.includes(sep)) return executable(resolve(command));
  return (process.env.PATH ?? '')
    .split(delimiter)
    .filter(Boolean)
    .map((directory) => join(directory, command))
    .map(executable)
    .find(Boolean);
}

export function findBrowserExecutable(explicit) {
  const override = explicit ?? process.env.PUI_BROWSER;
  if (override !== undefined) return resolveExecutable(override);
  switch (process.platform) {
    case 'darwin':
      return ['Google Chrome', 'Microsoft Edge', 'Chromium']
        .map((name) => `/Applications/${name}.app/Contents/MacOS/${name}`)
        .map(executable)
        .find(Boolean);
    case 'linux':
      return [
        'google-chrome',
        'google-chrome-stable',
        'chromium',
        'chromium-browser',
        'microsoft-edge',
      ]
        .map(resolveExecutable)
        .find(Boolean);
    case 'win32':
      return [
        ...new Set([
          process.env.ProgramFiles,
          process.env['ProgramFiles(x86)'],
          process.env.ProgramW6432,
        ]),
      ]
        .filter(Boolean)
        .flatMap((directory) => [
          join(directory, 'Google', 'Chrome', 'Application', 'chrome.exe'),
          join(directory, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        ])
        .map(executable)
        .find(Boolean);
  }
}

class BrowserNotRun extends Error {}

async function withTimeout(promise, milliseconds, message) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), milliseconds);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function startBrowser(browser, profile) {
  const child = spawn(
    browser,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      '--remote-debugging-address=127.0.0.1',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--disable-background-networking',
      '--disable-extensions',
      '--window-size=1440,900',
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  let stderr = '';
  let endpoint;
  let resolveEndpoint;
  const listening = new Promise((resolve) => {
    resolveEndpoint = resolve;
  });
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => {
    stderr = (stderr + chunk).slice(-8192);
    if (endpoint) return;
    endpoint = stderr.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/[^\s]+)/)?.[1];
    if (endpoint) resolveEndpoint(endpoint);
  });
  const closed = new Promise((resolve) => {
    child.once('error', (error) => resolve(error.message));
    child.once('exit', (code, signal) => resolve(`browser exited with ${signal ?? code}`));
  });
  return {
    child,
    closed,
    async connect(timeoutMs) {
      try {
        const url = await withTimeout(
          Promise.race([
            listening,
            closed.then((reason) => {
              throw new Error(reason);
            }),
          ]),
          timeoutMs,
          'timed out waiting for the DevTools endpoint',
        );
        return await connectCdp(url, timeoutMs);
      } catch (error) {
        const detail = stderr
          .trim()
          .split('\n')
          .filter(Boolean)
          .slice(-3)
          .join(' ')
          .replaceAll(profile, '<profile>');
        throw new BrowserNotRun(
          `Browser could not start CDP: ${error.message}${detail ? ' | ' + detail : ''}`,
        );
      }
    },
  };
}

async function stopBrowser({ child, closed }) {
  child.kill('SIGTERM');
  try {
    await withTimeout(closed, 1500, 'browser did not exit after SIGTERM');
  } catch {
    child.kill('SIGKILL');
    await closed;
  }
}

async function connectCdp(url, timeoutMs) {
  const socket = new WebSocket(url);
  const pending = new Map();
  const sessions = new Map();
  let sequence = 0;
  const onDisconnect = () => {
    for (const { reject } of pending.values()) reject(new Error('CDP connection closed'));
  };
  socket.addEventListener('close', onDisconnect);
  socket.addEventListener('error', onDisconnect);
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id !== undefined) {
      const request = pending.get(message.id);
      if (message.error) request?.reject(new Error(message.error.message));
      else request?.resolve(message.result);
    } else {
      sessions.get(message.sessionId)?.(message.method, message.params);
    }
  });
  try {
    await withTimeout(
      new Promise((resolve, reject) => {
        socket.addEventListener('open', resolve, { once: true });
        socket.addEventListener(
          'error',
          () => reject(new Error('DevTools WebSocket connection failed')),
          { once: true },
        );
        socket.addEventListener(
          'close',
          () => reject(new Error('DevTools WebSocket closed during startup')),
          { once: true },
        );
      }),
      timeoutMs,
      'timed out connecting to DevTools',
    );
  } catch (error) {
    socket.close();
    throw error;
  }

  return {
    async send(method, params = {}, sessionId, deadlineMs = timeoutMs) {
      if (socket.readyState !== WebSocket.OPEN) throw new Error('CDP connection closed');
      const id = ++sequence;
      try {
        return await withTimeout(
          new Promise((resolve, reject) => {
            pending.set(id, { resolve, reject });
            socket.send(JSON.stringify({ id, method, params, sessionId }));
          }),
          deadlineMs,
          `CDP command timed out: ${method}`,
        );
      } finally {
        pending.delete(id);
      }
    },
    listen(sessionId, listener) {
      if (listener) sessions.set(sessionId, listener);
      else sessions.delete(sessionId);
    },
    close() {
      socket.close();
    },
  };
}

// These functions run within the page using Runtime.evaluate.
function isVisible(element) {
  if (!element) return false;
  const { width, height } = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return (
    width > 0 &&
    height > 0 &&
    style.visibility === 'visible' &&
    style.display !== 'none' &&
    !element.closest('[hidden]')
  );
}

function isMounted(app) {
  return (
    isVisible(app) &&
    [...app.childNodes].some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE ||
        (node.nodeType === Node.TEXT_NODE && node.textContent.trim()),
    )
  );
}

function inspectPage() {
  const app = document.querySelector('#app');
  const boot = document.querySelector('#pui-boot-error');
  const anchors = [...document.querySelectorAll('[data-vue-source]')];
  const components = {
    ChatPanel: '[data-ai-component="ChatPanel"], .chat-panel',
    WorkspaceSmartCard: '.workspace-smart-card',
    AssistantHostLayout: '.partner-assistant-host',
  };
  const scrollAreas = document.querySelectorAll('.wb-scrollarea');
  const hostShell = Boolean(document.querySelector('.pui-host-shell'));
  const nativeOverflow = [...(app?.querySelectorAll('*') ?? [])]
    .filter((element) => {
      if (!isVisible(element) || element.closest('.wb-scrollarea__thumb, [aria-hidden="true"]'))
        return false;
      // Exclude the managed scrollbar viewport itself, but include nested native scrollers.
      if (element.matches('.wb-scrollarea, .wb-scrollarea__viewport')) return false;
      const style = getComputedStyle(element);
      return (
        (style.overflowY === 'auto' && element.scrollHeight > element.clientHeight + 1) ||
        (style.overflowX === 'auto' && element.scrollWidth > element.clientWidth + 1)
      );
    })
    .map((element) => ({
      tag: element.localName,
      id: element.id || null,
      class: element.getAttribute('class'),
    }));
  return {
    mounted: isMounted(app),
    bootErrorVisible: isVisible(boot),
    bootErrorText: isVisible(boot) ? boot.innerText : '',
    vueWarnings: Array.isArray(globalThis.__puiPreviewDiagnostics)
      ? globalThis.__puiPreviewDiagnostics
      : [],
    sourceAnchorCount: anchors.length,
    keyAnchors: Object.fromEntries(
      Object.entries(components).map(([name, marker]) => [
        name,
        document.querySelectorAll(`[data-vue-component="${name}"], ${marker}`).length,
      ]),
    ),
    scrollbarCheck: {
      hostShell,
      hasWorkbenchScrollbar: scrollAreas.length > 0,
      workbenchScrollbarCount: scrollAreas.length,
      nativeOverflowCount: nativeOverflow.length,
      nativeOverflow,
    },
  };
}

function pageReady(htmlUrl) {
  return (
    location.href.split('#')[0] === htmlUrl &&
    (isVisible(document.querySelector('#pui-boot-error')) ||
      (isMounted(document.querySelector('#app')) &&
        [...document.querySelectorAll('[data-template-ready]')].every(
          (node) => node.getAttribute('data-template-ready') === 'true',
        )))
  );
}

function normalizeText(text) {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function stepRoot(scope) {
  if (!scope || scope === 'page') return document;
  const css = scope === 'drawer' ? '.wb-drawer' : scope === 'story-panel' ? '#story-panel' : scope;
  const roots = [...document.querySelectorAll(css)].filter(isVisible);
  if (roots.length !== 1) throw new Error('Expected one visible scope: ' + scope + ', found ' + roots.length);
  return roots[0];
}

function includesText({text, scope}) {
  const root = stepRoot(scope);
  return normalizeText((root.body ?? root).innerText).includes(normalizeText(text));
}

function fieldValue(root, label) {
  const norm = v => normalizeText(v).replace(/[：:]$/, '').trim();
  const key = norm(label);
  const marked = [...root.querySelectorAll('[data-field]')].filter(el =>
    isVisible(el) && norm(el.dataset.field) === key);
  const nodes = marked.length ? marked : [...root.querySelectorAll('dt, th, label, strong, b, span')].filter(el =>
    isVisible(el) && norm(el.innerText) === key && !el.querySelector('span,strong,b'));
  if (nodes.length !== 1) throw new Error('Expected unique field ' + label + ', found ' + nodes.length);
  const node = nodes[0];
  if (marked.length) return normalizeText(node.value ?? node.innerText);
  if (node.control && isVisible(node.control)) return normalizeText(node.control.value);
  if (node.matches('dt,th')) {
    const cell = node.nextElementSibling;
    if (cell && cell.matches('dd,td') && isVisible(cell)) return normalizeText(cell.innerText);
    throw new Error('Missing field value: ' + label);
  }
  // Never search the entire drawer for a number. Stop at the next label or line.
  let value = '';
  for (let n = node.nextSibling; n; n = n.nextSibling) {
    if (n.nodeType === Node.TEXT_NODE) value += n.textContent;
    if (n.nodeType !== Node.ELEMENT_NODE) continue;
    if (n.matches('br,strong,b,label,dt,th,button,a')) break;
    if (isVisible(n)) value += n.value ?? n.innerText;
    break;
  }
  return normalizeText(value).replace(/^[：:]\s*/, '');
}

async function settlePage() {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  // A teleported drawer remains clickable until Vue removes the leaving host.
  const transitions = [...document.querySelectorAll('.wb-drawer-host')]
    .flatMap(host => host.getAnimations())
    .filter(animation => animation.transitionProperty === 'opacity');
  if (transitions.length) {
    await Promise.race([
      Promise.allSettled(transitions.map(animation => animation.finished)),
      new Promise(resolve => setTimeout(resolve, 600)),
    ]);
    await new Promise(requestAnimationFrame);
  }
  await Promise.resolve();
}

function findElement(step) {
  let root=stepRoot(step.scope);
  if (step.rowKey) {
    const rows=[...root.querySelectorAll('tbody tr')].filter(row=>isVisible(row) &&
      [...row.cells].some(cell=>normalizeText(cell.innerText)===normalizeText(step.rowKey)));
    if (rows.length!==1) throw new Error('Expected unique row '+step.rowKey+', found '+rows.length);
    root=rows[0];
  }
  const candidates = root.querySelectorAll(step.selector ?? '*');
  const interactive =
    'button, a[href], input, select, textarea, label, summary, [role], [tabindex]';
  const inputRole = {
    button: 'button',
    submit: 'button',
    reset: 'button',
    checkbox: 'checkbox',
    radio: 'radio',
    range: 'slider',
    search: 'searchbox',
  };
  function role(element) {
    const explicit = element.getAttribute('role');
    if (explicit) return explicit.split(/\s+/)[0];
    if (/^H[1-6]$/.test(element.tagName)) return 'heading';
    if (element.matches('a[href]')) return 'link';
    if (element.matches('input')) return inputRole[element.type] ?? 'textbox';
    if (element.matches('textarea')) return 'textbox';
    if (element.matches('select')) return element.multiple ? 'listbox' : 'combobox';
    return element.localName;
  }
  function name(element) {
    const references = element
      .getAttribute('aria-labelledby')
      ?.split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ');
    const label = [...(element.labels ?? [])].map((node) => node.textContent).join(' ');
    return normalizeText(
      references ||
        element.getAttribute('aria-label') ||
        label ||
        (element.matches('input[type="button"], input[type="submit"], input[type="reset"]')
          ? element.value
          : '') ||
        element.innerText ||
        element.getAttribute('title'),
    );
  }
  function target(element) {
    // A visually styled label may be the pointer target for a radio with a hidden input.
    if (step.action === 'click' && element.matches('input[type="radio"], input[type="checkbox"]')) {
      return [...(element.labels ?? [])].find(isVisible) ?? element;
    }
    return element;
  }
  // Prefer a real choice over a metric or status with the same text.
  if (step.action === 'click' && (step.text || step.role)) {
    const hits = [...candidates].filter(el => isVisible(target(el)) &&
      !el.closest('[aria-hidden="true"]') &&
      (!step.role || (role(el) === step.role && name(el) === normalizeText(step.name))) &&
      (!step.label || name(el) === normalizeText(step.label)) &&
      (!step.text || normalizeText(el.innerText) === normalizeText(step.text)) &&
      (step.selector || step.role || el.matches(interactive)));
    const choices = hits.filter(el => role(el) === 'radio');
    const unique = [...new Set((choices.length ? choices : hits).map(target))];
    if (unique.length === 1) return unique[0];
    if (unique.length > 1) {
      if (step.previousRow) {
        const matches = unique.filter(el => [...(el.closest('tr')?.cells ?? [])]
          .some(cell => normalizeText(cell.innerText) === normalizeText(step.previousRow)));
        if (matches.length === 1) return matches[0];
      }
      const hints = unique.slice(0,6).map(el => [role(el),name(el).slice(0,45),
        el.closest('tr,[role=dialog],section,nav,form')?.innerText?.trim().slice(0,60)]);
      if (unique.some(el=>el.closest('tbody tr')) || step.role || choices.length)
        throw new Error('Ambiguous click: specify rowKey, scope or selector ' + JSON.stringify(hints));
      // Keep legacy page-level text links usable, but expose the choice to reviewers.
      step.locatorCandidates=hints;
      return unique[0];
    }
    if (step.role) return;
  }
  for (const element of candidates) {
    const clickable = target(element);
    if (!isVisible(clickable) || element.closest('[aria-hidden="true"]')) continue;
    if (step.selector && !step.text && !step.label && !step.placeholder && !step.role) return clickable;
    if (step.action === 'fill' && !element.matches('input, textarea')) continue;
    if (step.role && role(element) === step.role && name(element) === normalizeText(step.name))
      return clickable;
    if (
      step.label &&
      name(element) === normalizeText(step.label) &&
      (element.matches(interactive) || step.action === 'fill')
    )
      return clickable;
    if (step.placeholder && element.getAttribute('placeholder') === step.placeholder)
      return clickable;
    if (
      step.text &&
      element.matches(interactive) &&
      normalizeText(element.innerText) === normalizeText(step.text)
    )
      return clickable;
  }
  if (step.text) {
    const matches = [...candidates].filter(
      (element) =>
        isVisible(element) &&
        !element.closest('[aria-hidden="true"]') &&
        normalizeText(element.innerText) === normalizeText(step.text),
    );
    // Select a leaf text match rather than an ancestor containing only that text.
    return matches.find(
      (element, index) => !matches.slice(index + 1).some((child) => element.contains(child)),
    );
  }
}

function applyStep(step) {
  const root = stepRoot(step.scope);
  switch (step.action) {
    case 'expectField':
    case 'expectValue': {
      const actual = step.action === 'expectField'
        ? fieldValue(root, step.label)
        : findElement(step)?.value;
      if (actual !== step.value)
        throw new Error('Expected ' + (step.label ?? step.placeholder ?? step.selector) + ' = ' + step.value + ', got ' + JSON.stringify(actual));
      return { actual };
    }
    case 'expectRowCount': {
      if (!step.selector && ![...root.querySelectorAll('table')].some(isVisible))
        throw new Error('No visible table');
      const actual = [...root.querySelectorAll(step.selector ?? 'tbody tr')].filter(isVisible).length;
      if (actual !== step.count) throw new Error('Expected ' + step.count + ' visible rows, got ' + actual);
      return { actual };
    }
    case 'expectError': {
      const panel = [...document.querySelectorAll('.wb-drawer')].filter(isVisible).at(-1);
      const area = !step.scope && panel ? panel : root;
      const alerts = [...area.querySelectorAll(step.selector ?? '[role="alert"],.wb-alert,[data-error]')];
      const hit = alerts.find(e => isVisible(e) && (!panel || panel.contains(e)) &&
        normalizeText(e.innerText).includes(normalizeText(step.text)));
      if (!hit) throw new Error('Missing error in active form: ' + step.text);
      hit.scrollIntoView({block:'nearest'});
      const box = hit.getBoundingClientRect();
      const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      if (!hit.contains(top)) throw new Error('Error is obscured: ' + step.text);
      return {actual:normalizeText(hit.innerText)};
    }
    case 'expectRecord': {
      const matches=[...root.querySelectorAll(step.selector)].filter(isVisible)
        .map(n=>normalizeText(n.innerText)).filter(t=>t.includes(normalizeText(step.key)));
      if(matches.length!==1 || !matches[0].includes(normalizeText(step.text)))
        throw new Error('Expected one record containing '+step.key+' and '+step.text);
      return {actual:matches[0]};
    }
    case 'expectRow': {
      const rows = [...root.querySelectorAll(step.selector ?? 'tbody tr')].filter(isVisible);
      const cells = row => [...row.querySelectorAll('td, [role="cell"]')].filter(isVisible)
        .filter(cell => !cell.querySelector('button,a,input,[role="button"]'))
        .map(cell => normalizeText(cell.innerText));
      const matches = rows.map(cells).filter(values => values.includes(normalizeText(step.key)) &&
        (step.withKey === undefined || values.includes(normalizeText(step.withKey))));
      if (step.cells && (matches.length !== 1 || matches[0].length !== step.cells.length ||
          step.cells.some((value,i) => normalizeText(value) !== matches[0][i])))
        throw new Error('Expected one ordered row: ' + step.cells.join(' | '));
      if (matches.length !== 1 || !matches[0].includes(normalizeText(step.text)))
        throw new Error('Expected unique visible row ' + step.key + ' with exact cell ' + step.text);
      return {actual:matches[0]};
    }
    case 'expectText':
      if (!includesText(step)) throw new Error('Expected text: ' + step.text);
      break;
    case 'expectNoText':
      if (includesText(step)) throw new Error('Unexpected text: ' + step.text);
      break;
    case 'expectSelector': {
      const count = root.querySelectorAll(step.selector).length;
      const minimum = step.minCount ?? 1;
      if (count < minimum)
        throw new Error(`Expected ${minimum} match(es) for ${step.selector}, found ${count}`);
      break;
    }
    case 'expectAttr': {
      const value = root.querySelector(step.selector)?.getAttribute(step.attr);
      if (
        value == null ||
        (step.equals !== undefined && value !== step.equals) ||
        (step.contains !== undefined && !value.includes(step.contains))
      ) {
        throw new Error(`Unexpected ${step.attr} for ${step.selector}: ${JSON.stringify(value)}`);
      }
      break;
    }
    case 'click':
    case 'fill':
    case 'press': {
      const element =
        step.action === 'press' && !step.selector ? document.activeElement : findElement(step);
      if (!element) throw new Error('No visible element matched the requested locator');
      if (element.matches(':disabled') || element.closest('[aria-disabled="true"]')) {
        throw new Error('The matched element is disabled');
      }
      if (step.action === 'click') {
        element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        element.focus();
        element.click();
        if(step.locatorCandidates) return {locatorCandidates:step.locatorCandidates};
      } else if (step.action === 'fill') {
        if (!element.matches('input, textarea') || element.readOnly)
          throw new Error('Expected an editable input or textarea');
        const type = element.matches('textarea') ? HTMLTextAreaElement : HTMLInputElement;
        element.focus();
        Object.getOwnPropertyDescriptor(type.prototype, 'value').set.call(element, step.value);
        element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        element.focus();
        if (step.selector && document.activeElement !== element)
          throw new Error('The matched element could not receive keyboard focus');
      }
      break;
    }
  }
}

const pageFunctions = [isVisible, isMounted, normalizeText, stepRoot, fieldValue, includesText, findElement]
  .map(String)
  .join('\n');

// Runs in the inspected document. Only observe rendered business UI.
function watchQuality() {
  if (window.__puiQuality) return;
  const state = window.__puiQuality = { issues: [], motion: [], reduced: matchMedia('(prefers-reduced-motion: reduce)').matches };
  for (const event of ['transitionrun','transitionend','transitioncancel']) {
    document.addEventListener(event, e => {
      if (e.propertyName !== 'transform' || !e.target.matches('.wb-drawer')) return;
      const host = e.target.closest('.wb-drawer-host');
      const direction = /leave/.test(host?.className) ? 'exit' : 'enter';
      const item = { event, direction, seconds: e.elapsedTime };
      state.motion.push(item);
      // Vue may unmount the host on opacity end before the panel emits transitionend.
      if (event === 'transitionrun') {
        const start = e.target.getBoundingClientRect();
        const sample = () => {
          if (!e.target.isConnected) return;
          const current = e.target.getBoundingClientRect();
          if (Math.hypot(start.x-current.x,start.y-current.y)>1) item.displaced=true;
          else if (e.target.getAnimations().length) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }
    }, true);
  }
}

function inspectQuality() {
  const state = window.__puiQuality;
  const visible = selector => [...document.querySelectorAll(selector)].filter(isVisible);
  const flag = message => { if (!state.issues.includes(message)) state.issues.push(message); };
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) flag('页面横向溢出');
  const localTabs = visible('.pt-site .wb-top-nav [role="tab"]');
  if (localTabs.length > 1) flag('PortalSiteLayout 多页导航请配置有效 href 并同步选中态，普通 tab 不转发 navigate');
  if (/请先.{0,12}(故事|演示)面板.{0,10}(身份|角色)/.test(document.querySelector('#app')?.innerText ?? ''))
    flag('首屏缺少业务身份，请在业务挂载前初始化角色');
  for (const card of visible('.wb-card--size-xxxl')) {
    if (card.closest('.pt-site')) continue;
    const parent = card.parentElement;
    if (!parent || parent.closest('.wb-card-grid') || getComputedStyle(parent).display !== 'grid') continue;
    const peers = [...parent.children].filter(el => el.matches('.wb-card--size-xxxl') && isVisible(el));
    if (peers.length >= 3 && getComputedStyle(parent).gridTemplateColumns.split(' ').length > 1 &&
        peers.every(el => el.offsetLeft === card.offsetLeft && el.offsetWidth >= parent.clientWidth * .90))
      flag('多列网格内多张卡片均占满整行，请使用 WorkbenchCardGrid 并设置卡片尺寸');
  }
  if (visible('.wb-card-grid.is-grid-visible').length) flag('交付页面出现调试网格 show-grid');
  if (visible('#app h1').length > 1) flag('重复页面主标题');
  if (visible('#app .wb-top-nav, #app .portal-site-header').length > 1) flag('重复公共导航');
  for (const el of visible('#app nav, #app [role="navigation"]')) {
    const labels = visible('#app nav, #app [role="navigation"]').filter(n=>normalizeText(n.innerText)===normalizeText(el.innerText));
    if (el.innerText.trim() && labels.length > 1 && labels.some(n => !el.contains(n) && !n.contains(el))) flag('重复导航内容');
  }
  for (const button of visible('.wb-button')) {
    if (/^(取消|Cancel)$/i.test(button.innerText.trim()) &&
        !button.matches('.wb-button--secondary:not(.wb-button--dashed)'))
      flag('独立取消按钮应使用 secondary 默认实线描边');
  }
  // Only compare peers. The page, drawer and dialog have separate actions.
  const groups = new Set();
  for (const button of visible('.wb-button--primary')) {
    const group = button.parentElement;
    if (groups.has(group)) flag('同一操作区存在多个强调填充按钮，辅助操作用 secondary 或 text');
    groups.add(group);
  }
  const business = [document.querySelector('#app'),...visible('.wb-drawer')].map(n=>n?.innerText || '').join(' ');
  if (/当前体验角色|本演示不可|演示路线|演示说明|重置演示|模拟身份切换/.test(business)) flag('业务区混入故事讲解或模拟控制');
  for (const el of visible('#app button,#app select')) {
    if (/切换身份|模拟角色|切换演示/.test(el.innerText) ||
      (el.matches('select') && /当前身份/.test(el.parentElement.innerText) && el.options.length>1)) flag('模拟身份切换应放入独立面板');
  }
  for (const el of visible('[role="dialog"],aside.drawer,section.drawer')) {
    if (!el.closest('.wb-drawer-host') && /drawer/i.test(el.className)) flag('检测到自制抽屉，改用 WorkbenchDrawer');
  }
  for (const el of visible('.wb-card__body,[class*="insight"] li,[class*="insight"] [role="button"]')) {
    if (!el.querySelector('img,svg,video,canvas,input,button') && /^[\s\d;；,，。·]*[;；][\s\d;；,，。·]*$/.test(el.innerText)) flag('卡片只有编号或标点');
  }
  return { ...state, drawer: visible('.wb-drawer').length > 0 };
}

function pageClient(cdp, sessionId) {
  const send = (method, params, timeoutMs) => cdp.send(method, params, sessionId, timeoutMs);
  return {
    send,
    async evaluate(fn, argument, timeoutMs) {
      const result = await send(
        'Runtime.evaluate',
        {
          expression: `(() => { ${pageFunctions}\nreturn (${fn})(${JSON.stringify(argument) ?? ''}); })()`,
          returnByValue: true,
          awaitPromise: true,
        },
        timeoutMs,
      );
      if (result.exceptionDetails) {
        throw new Error(
          result.exceptionDetails.exception?.description ?? result.exceptionDetails.text,
        );
      }
      return result.result.value;
    },
  };
}

async function waitFor(page, predicate, argument, timeoutMs, reason) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const remaining = () => Math.max(1, deadline - Date.now());
    try {
      if (await page.evaluate(predicate, argument, remaining())) return;
      if (Date.now() < deadline) await page.evaluate(settlePage, undefined, remaining());
    } catch (error) {
      if (
        !/Cannot find (?:default )?(?:execution )?context|Execution context was destroyed/i.test(
          error.message,
        )
      )
        throw error;
    }
  }
  throw new Error(reason);
}

function positiveTimeout(value) {
  return Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
}

export function readSteps(input) {
  if (input === undefined) return [];
  const value = typeof input === 'string' ? JSON.parse(readFileSync(input, 'utf8')) : input;
  const steps = Array.isArray(value) ? value : value?.steps;
  if (!Array.isArray(steps))
    throw new Error('STEPS_INVALID: expected an array or an object containing steps');
  for (const [index, step] of steps.entries()) {
    const has = (key) => typeof step?.[key] === 'string' && Boolean(step[key].trim());
    const optional = (key) => step[key] === undefined || typeof step[key] === 'string';
    let valid;
    switch (step?.action) {
      case 'click':
        valid = has('selector') || has('text') || has('label') || (has('role') && has('name'));
        break;
      case 'fill':
        valid =
          (has('selector') || has('placeholder') || has('label')) && typeof step.value === 'string';
        break;
      case 'press':
        valid = has('key') && (step.selector === undefined || has('selector'));
        break;
      case 'waitText':
        valid = has('text') && (step.timeoutMs === undefined || positiveTimeout(step.timeoutMs));
        break;
      case 'reload':
        valid = step.scope === undefined;
        break;
      case 'expectValue':
        valid = (has('selector') || has('placeholder') || has('label')) && typeof step.value === 'string';
        break;
      case 'expectField':
        valid = has('label') && has('value');
        break;
      case 'expectError':
        valid = has('text');
        break;
      case 'expectRowCount':
        valid = Number.isInteger(step.count) && step.count >= 0;
        break;
      case 'expectRecord':
        valid = has('selector') && has('key') && has('text') && step.key.trim() !== step.text.trim()
          && !/^(html|body|#app|main|\*)$/i.test(step.selector.trim());
        break;
      case 'expectRow':
        valid = has('key') && has('text') && step.key.trim() !== step.text.trim() && (step.selector === undefined || has('selector')) &&
          (step.withKey === undefined || has('withKey')) &&
          (step.cells === undefined || Array.isArray(step.cells) && step.cells.length > 1 &&
            step.cells.every(v=>typeof v === 'string' && v.trim()));
        break;
      case 'expectText':
      case 'expectNoText':
        valid = has('text');
        break;
      case 'expectSelector':
        valid =
          has('selector') &&
          (step.minCount === undefined || (Number.isInteger(step.minCount) && step.minCount >= 0));
        break;
      case 'expectAttr':
        valid = has('selector') && has('attr') && optional('contains') && optional('equals');
        break;
      case 'waitIdle':
        valid = true;
        break;
    }
    if (!valid || (step.rowKey!==undefined && (!has('rowKey') || !['fill','click'].includes(step.action))) || (step.capture !== undefined && typeof step.capture !== 'boolean') || (step.scope !== undefined && !has('scope')) ||
        (step.selector !== undefined && !has('selector')) || (step.scope && step.action === 'press' && !has('selector')))
      throw new Error(
        `STEPS_INVALID: step ${index + 1} has an unsupported action or invalid fields`,
      );
  }
  return steps;
}

async function pressKey(page, key) {
  const printable = [...key].length === 1;
  const letters = /^[a-z]$/i.test(key);
  const digits = /^[0-9]$/.test(key);
  const virtualKeys = {
    Backspace: 8,
    Tab: 9,
    Enter: 13,
    Escape: 27,
    ' ': 32,
    PageUp: 33,
    PageDown: 34,
    End: 35,
    Home: 36,
    ArrowLeft: 37,
    ArrowUp: 38,
    ArrowRight: 39,
    ArrowDown: 40,
    Delete: 46,
  };
  const code = letters
    ? 'Key' + key.toUpperCase()
    : digits
      ? 'Digit' + key
      : key === ' '
        ? 'Space'
        : key;
  const keyCode = virtualKeys[key] ?? (letters || digits ? key.toUpperCase().charCodeAt(0) : 0);
  const base = { key, code, windowsVirtualKeyCode: keyCode };
  const text = key === 'Enter' ? '\r' : printable ? key : '';
  await page.send('Input.dispatchKeyEvent', {
    ...base,
    type: text ? 'keyDown' : 'rawKeyDown',
    text,
  });
  await page.send('Input.dispatchKeyEvent', { ...base, type: 'keyUp' });
}

async function runStep(page, step, index, timeoutMs) {
  const start = Date.now();
  const info = {
    index,
    name: step.name ?? `${step.action} ${step.text ?? step.selector ?? step.label ?? ''}`.trim(),
    action: step.action,
  };
  try {
    let observed;
    if (step.action === 'reload') {
      const before = await page.evaluate(() => performance.timeOrigin);
      const url = await page.evaluate(() => location.href.split('#')[0]);
      await page.send('Page.reload', { ignoreCache: true });
      await waitFor(page, old => performance.timeOrigin !== old &&
        performance.getEntriesByType('navigation')[0]?.type === 'reload',
        before, timeoutMs, 'No new document after reload');
      await waitFor(page, pageReady, url, timeoutMs, 'Preview did not remount after reload');
      observed = { navigation: 'reload' };
    } else if (step.action === 'waitText') {
      await waitFor(
        page,
        includesText,
        step,
        step.timeoutMs ?? timeoutMs,
        'Timed out waiting for text: ' + step.text,
      );
    } else if (step.action !== 'waitIdle') {
      observed = await page.evaluate(applyStep, step);
      if (step.action === 'press') await pressKey(page, step.key);
    }
    await page.evaluate(settlePage);
    return { ...info, ...observed, status: 'pass', durationMs: Date.now() - start };
  } catch (error) {
    return {
      ...info,
      status: 'fail',
      durationMs: Date.now() - start,
      error: error.message.split('\n')[0],
    };
  }
}

async function openTarget(cdp) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  return { targetId, sessionId };
}

async function inspectViewport(cdp, target, viewport, report, options, steps) {
  const { sessionId, targetId } = target;
  const page = pageClient(cdp, sessionId);
  const pageErrors = [];
  const consoleErrors = [];
  const result = {
    ...viewport, status: 'fail', pageErrors, consoleErrors,
    interaction: { status: 'not-run', planned: steps.length, executed: 0, passed: 0 },
  };
  report.viewports.push(result);
  cdp.listen(sessionId, (method, params) => {
    if (method === 'Runtime.exceptionThrown') {
      const error = params.exceptionDetails;
      pageErrors.push(error.exception?.description ?? error.text);
    }
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
      consoleErrors.push(
        params.args.map((arg) => arg.description ?? arg.value ?? arg.type).join(' '),
      );
    }
  });
  try {
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    await page.send('Log.enable');
    await page.send('Emulation.setDeviceMetricsOverride', {
      ...viewport,
      mobile: false,
      deviceScaleFactor: 1,
    });
    const navigation = await page.send('Page.navigate', { url: options.htmlUrl });
    if (navigation.errorText) throw new Error(navigation.errorText);
    try {
      await waitFor(
        page,
        pageReady,
        options.htmlUrl,
        options.timeoutMs,
        'Timed out waiting for the preview to mount and become ready',
      );
    } catch (error) {
      result.error = error.message;
    }
    if (!result.error) {
      await page.evaluate(settlePage);
      const audit = options.evidenceDir && viewport.width === Number(options.primary);
      const capture = async name => {
        const {data} = await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
        writeFileSync(resolve(options.evidenceDir,name),Buffer.from(data,'base64'));
      };
      let before;
      if (audit) {
        await page.evaluate(watchQuality);
        before = await page.evaluate(inspectQuality);
        result.quality = { issues: [...before.issues], motion: [], captures: [], reduced: before.reduced };
        await capture('initial-'+viewport.width+'.png');
      }
      if (options.storyLayout) {
        result.layoutIssues = await page.evaluate(() => {
          const shell = document.querySelector('[data-workbench-shell]');
          const issues = [];
          if (!shell || shell.getBoundingClientRect().width < document.documentElement.clientWidth - 2)
            issues.push('工作台框架缺失或被限宽');
          if (!shell?.querySelector(':scope > main.feature-container h1')?.innerText.trim()) issues.push('页面标题缺失');
          if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) issues.push('页面横向溢出');
          if (!document.querySelector('.story-handle')) issues.push('独立故事入口缺失');
          const users = JSON.parse(document.querySelector('.story-handle')?.dataset.storyUsers || '[]');
          const buttons = [...document.querySelectorAll('#app button, #app [role="button"]')];
          if (users.length > 1 && users.every(user => buttons.some(b => b.innerText.trim() === user)))
            issues.push('模拟角色按钮重复出现在业务页面');
          return issues;
        });
        const { data } = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        writeFileSync(resolve(options.storyLayout, 'initial-' + viewport.width + '.png'), Buffer.from(data, 'base64'));
      }
      if (!(await page.evaluate(() => isVisible(document.querySelector('#pui-boot-error'))))) {
        for (const [index, step] of steps.entries()) {
          const previous = steps[index - 1];
          const scoped = previous?.action === 'click' && previous.selector === '.story-handle' &&
            step.action === 'click' && step.text && !step.scope
            ? { ...step, scope: 'story-panel' } : step;
          const action = previous?.action==='expectRow' && report.steps[index-1]?.status==='pass' &&
            scoped.action==='click' && !scoped.selector && !scoped.rowKey
              ? {...scoped, previousRow:previous.key} : scoped;
          report.steps[index] = await runStep(page, action, index, options.timeoutMs);
          if (audit) {
            const q = result.quality;
            await page.evaluate(watchQuality);
            const after = await page.evaluate(inspectQuality);
            for (const issue of after.issues) if (!q.issues.includes(issue)) q.issues.push(issue);
            const actual = report.steps[index];
            if (step.action !== 'reload' && before.drawer !== after.drawer) {
              const direction = after.drawer ? 'enter' : 'exit';
              if (after.drawer) {
                const clipped = await page.evaluate(() => {
                  const drawer = [...document.querySelectorAll('.wb-drawer')].filter(isVisible).at(-1);
                  if (!drawer) return false;
                  return [...drawer.querySelectorAll('.wb-button--primary')].filter(isVisible).some(button => {
                    const group = button.parentElement;
                    if (!group.matches('footer,[class*="actions"],[class*="footer"],[role="group"]') &&
                        group.querySelectorAll('.wb-button').length < 2) return false;
                    const r = button.getBoundingClientRect();
                    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
                    return r.bottom > innerHeight + 1 || r.top < -1 || !button.contains(hit);
                  });
                });
                if (clipped) q.issues.push('抽屉打开时主操作被遮挡，请用 #footer 固定操作区 @'+(index+1));
              }
              const events = after.motion.slice(before.motion.length);
              const animated = events.some(e=>e.displaced || (e.event==='transitionend' && e.seconds>0));
              q.motion.push({step:index+1,direction,animated,events});
              if (!animated && !after.reduced) q.issues.push('抽屉缺少过渡 '+direction+' @'+(index+1));
            }
            if (actual.status === 'pass' && (step.capture || (after.drawer && !before.drawer && !q.captures.length && !steps.some(s=>s.capture)))) {
              const file = 'step-'+viewport.width+'-'+(index+1)+'.png';
              await capture(file);
              q.captures.push({file,step:index+1,explicit:!!step.capture});
              actual.screenshot=file;
            }
            before=after;
          }
          const current = report.steps[index];
          const boot = await page.evaluate(() => {
            const el = document.querySelector('#pui-boot-error');
            return isVisible(el) ? el.innerText.slice(0,500) : '';
          });
          const fatal = boot || pageErrors[0];
          if (fatal) Object.assign(current,{status:'fail',error:String(fatal)});
          if (current.status === 'fail' && !report.firstFailure) {
            const context = await page.evaluate(() => ({
              text: document.body.innerText.slice(0,2000),
              controls: [...document.querySelectorAll('button,[role=radio],input')].filter(isVisible)
                .slice(0,60).map(el=>[el.getAttribute('role')||el.localName,
                  (el.innerText || el.getAttribute('aria-label') || el.placeholder || '').slice(0,65),
                  el.closest('tr,section,nav,[role=dialog]')?.tagName])
            }));
            report.firstFailure={step:index+1, error:current.error, context};
            if (audit) await capture('failure-'+viewport.width+'.png');
          }
          result.interaction.executed++;
          if (report.steps[index].status === 'pass') result.interaction.passed++;
          result.interaction.status = result.interaction.passed === steps.length ? 'pass' : 'fail';
          if (fatal || (audit && current.status === 'fail' && ['click','press','fill','reload'].includes(step.action))) {
            for (const next of report.steps.slice(index+1)) Object.assign(next,{status:'blocked',error:'Blocked by step '+(index+1)});
            break;
          }
        }
      }
    }
    Object.assign(result, await page.evaluate(inspectPage));
    if (options.screenshot) {
      const { data } = await page.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
      });
      result.screenshot = resolve(options.screenshot, `${viewport.width}x${viewport.height}.png`);
      writeFileSync(result.screenshot, Buffer.from(data, 'base64'));
    }
    if (
      !result.error &&
      result.mounted &&
      !result.bootErrorVisible &&
      !pageErrors.length &&
      !consoleErrors.length &&
      (options.allowVueWarnings || !result.vueWarnings.length)
    ) {
      result.status = 'pass';
    }
  } catch (error) {
    result.error = error.message;
    if (!('mounted' in result)) {
      Object.assign(result, {
        mounted: false,
        bootErrorVisible: false,
        bootErrorText: '',
        vueWarnings: [],
        sourceAnchorCount: 0,
      });
    }
  } finally {
    await cdp.send('Target.closeTarget', { targetId }).catch(() => {});
    cdp.listen(sessionId);
  }
}

export function previewVerificationSummary(report) {
  const result = report.status === 'pass' ? 'OK' : report.status === 'not-run' ? 'NOT_RUN' : 'FAIL';
  const total = (count) => report.viewports.reduce((sum, item) => sum + count(item), 0);
  return [
    `RESULT: ${result}`,
    ...(report.reason ? [`REASON: ${report.reason}`] : []),
    ...(report.reportPath ? [`REPORT_PATH: ${report.reportPath}`] : []),
    `VIEWPORTS: ${report.viewports.map(({ width, height, status }) => `${width}x${height}=${status === 'pass' ? 'ok' : 'fail'}`).join(', ') || 'not-run'}`,
    `INTERACTION: ${report.viewports.map(v => `${v.width}x${v.height}=${v.interaction?.status ?? 'not-run'}`).join(', ') || 'not-run'}`,
    'VISUAL_REVIEW: not-run',
    `ERRORS: page=${total((item) => item.pageErrors.length)}, console=${total((item) => item.consoleErrors.length)}, boot=${total((item) => Number(item.bootErrorVisible))}, vueWarnings=${total((item) => item.vueWarnings.length)}`,
    `ANCHORS: data-vue-source=${report.viewports[0]?.sourceAnchorCount ?? 0}`,
    `STEPS: ${report.steps.filter((step) => step.status === 'pass').length}/${report.steps.length}`,
  ].join('\n');
}

export async function verifyPreviewHtml({
  html,
  steps: stepInput,
  primary = 1440,
  storyLayout,
  evidenceDir,
  out,
  browser: explicitBrowser,
  screenshot,
  timeoutMs = defaultTimeout,
  allowVueWarnings = false,
} = {}) {
  if (!html) throw new Error('--html is required');
  const htmlPath = realpathSync(html);
  if (!statSync(htmlPath).isFile()) throw new Error('--html must point to a file');
  if (!positiveTimeout(timeoutMs))
    throw new Error('--timeout must be a positive integer in milliseconds');
  if (out && (resolve(out) === htmlPath || (existsSync(out) && realpathSync(out) === htmlPath))) {
    throw new Error('--out must not overwrite the preview HTML');
  }
  const first = viewports.find(v => v.width === Number(primary));
  if (!first) throw new Error('--primary must be 1440 or 1280');
  const other = viewports.find(v => v !== first);
  const steps = readSteps(stepInput);
  const report = {
    status: 'fail',
    htmlPath,
    ...(out ? { reportPath: resolve(out) } : {}),
    visualReview: 'not-run',
    viewports: [],
    steps: steps.map((step, index) => ({
      index,
      name: step.name ?? step.action,
      action: step.action,
      status: 'fail',
      durationMs: 0,
      error: 'Step did not run',
    })),
  };
  let profile;
  let processHandle;
  let cdp;
  try {
    const browser = findBrowserExecutable(explicitBrowser);
    if (!browser) {
      throw new BrowserNotRun(
        explicitBrowser || process.env.PUI_BROWSER
          ? 'The browser specified by --browser or PUI_BROWSER was not found or is not executable.'
          : 'Chrome, Edge or Chromium was not found. Set --browser or PUI_BROWSER to its executable.',
      );
    }
    profile = mkdtempSync(join(tmpdir(), 'pui-preview-browser-'));
    processHandle = startBrowser(browser, profile);
    cdp = await processHandle.connect(timeoutMs);
    let target;
    try {
      target = await openTarget(cdp);
    } catch (error) {
      throw new BrowserNotRun('Browser could not open a CDP page: ' + error.message);
    }
    if (screenshot) mkdirSync(screenshot, { recursive: true });
    const options = {
      primary,
      htmlUrl: pathToFileURL(htmlPath).href,
      timeoutMs,
      screenshot,
      storyLayout,
      evidenceDir,
      allowVueWarnings,
    };
    await inspectViewport(cdp, target, first, report, options, steps);
    await inspectViewport(cdp, await openTarget(cdp), other, report, options, []);
    report.status =
      report.viewports.every((item) => item.status === 'pass') &&
      report.steps.every((step) => step.status === 'pass')
        ? 'pass'
        : 'fail';
    if (report.status === 'fail') {
      report.reason =
        report.viewports.find((item) => item.error)?.error ??
        report.steps.find((step) => step.status === 'fail')?.error;
    }
  } catch (error) {
    report.status = error instanceof BrowserNotRun ? 'not-run' : 'fail';
    report.reason = error.message;
  } finally {
    cdp?.close();
    try {
      if (processHandle) await stopBrowser(processHandle);
    } finally {
      if (profile)
        rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }
  if (out) {
    mkdirSync(dirname(report.reportPath), { recursive: true });
    writeFileSync(report.reportPath, JSON.stringify(report, null, 2) + '\n');
  }
  return report;
}

async function main() {
  const { values } = parseArgs({
    options: {
      html: { type: 'string' },
      steps: { type: 'string' },
      primary: { type: 'string' },
      out: { type: 'string' },
      browser: { type: 'string' },
      screenshot: { type: 'string' },
      timeout: { type: 'string' },
      'allow-vue-warnings': { type: 'boolean' },
      json: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) return console.log(usage);
  const report = await verifyPreviewHtml({
    ...values,
    timeoutMs: values.timeout === undefined ? undefined : Number(values.timeout),
    allowVueWarnings: values['allow-vue-warnings'],
  });
  console.log(values.json ? JSON.stringify(report, null, 2) : previewVerificationSummary(report));
  process.exitCode = report.status === 'pass' ? 0 : report.status === 'not-run' ? 2 : 1;
}

if (
  process.argv[1] &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  try {
    await main();
  } catch (error) {
    console.error('RESULT: FAIL\nREASON: ' + error.message);
    process.exitCode = 1;
  }
}
