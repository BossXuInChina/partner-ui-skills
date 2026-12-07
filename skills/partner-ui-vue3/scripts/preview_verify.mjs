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
  'node scripts/preview_verify.mjs --html <path> [--steps <steps.json>] [--out <report.json>] [--browser <exe>] [--screenshot <dir>] [--timeout <ms>] [--allow-vue-warnings] [--json]';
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

function includesText(text) {
  return normalizeText(document.body?.innerText).includes(normalizeText(text));
}

async function settlePage() {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await Promise.resolve();
}

function findElement(step) {
  const candidates = document.querySelectorAll(step.selector ?? '*');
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
  for (const element of candidates) {
    const clickable = target(element);
    if (!isVisible(clickable) || element.closest('[aria-hidden="true"]')) continue;
    if (step.selector) return clickable;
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
  switch (step.action) {
    case 'expectText':
      if (!includesText(step.text)) throw new Error('Expected text: ' + step.text);
      break;
    case 'expectNoText':
      if (includesText(step.text)) throw new Error('Unexpected text: ' + step.text);
      break;
    case 'expectSelector': {
      const count = document.querySelectorAll(step.selector).length;
      const minimum = step.minCount ?? 1;
      if (count < minimum)
        throw new Error(`Expected ${minimum} match(es) for ${step.selector}, found ${count}`);
      break;
    }
    case 'expectAttr': {
      const value = document.querySelector(step.selector)?.getAttribute(step.attr);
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

const pageFunctions = [isVisible, isMounted, normalizeText, includesText, findElement]
  .map(String)
  .join('\n');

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

function readSteps(input) {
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
    if (!valid)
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
    if (step.action === 'waitText') {
      await waitFor(
        page,
        includesText,
        step.text,
        step.timeoutMs ?? timeoutMs,
        'Timed out waiting for text: ' + step.text,
      );
    } else if (step.action !== 'waitIdle') {
      await page.evaluate(applyStep, step);
      if (step.action === 'press') await pressKey(page, step.key);
    }
    await page.evaluate(settlePage);
    return { ...info, status: 'pass', durationMs: Date.now() - start };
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
  const result = { ...viewport, status: 'fail', pageErrors, consoleErrors };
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
      if (!(await page.evaluate(() => isVisible(document.querySelector('#pui-boot-error'))))) {
        for (const [index, step] of steps.entries()) {
          report.steps[index] = await runStep(page, step, index, options.timeoutMs);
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
    `ERRORS: page=${total((item) => item.pageErrors.length)}, console=${total((item) => item.consoleErrors.length)}, boot=${total((item) => Number(item.bootErrorVisible))}, vueWarnings=${total((item) => item.vueWarnings.length)}`,
    `ANCHORS: data-vue-source=${report.viewports[0]?.sourceAnchorCount ?? 0}`,
    `STEPS: ${report.steps.filter((step) => step.status === 'pass').length}/${report.steps.length}`,
  ].join('\n');
}

export async function verifyPreviewHtml({
  html,
  steps: stepInput,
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
  const steps = readSteps(stepInput);
  const report = {
    status: 'fail',
    htmlPath,
    ...(out ? { reportPath: resolve(out) } : {}),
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
      htmlUrl: pathToFileURL(htmlPath).href,
      timeoutMs,
      screenshot,
      allowVueWarnings,
    };
    await inspectViewport(cdp, target, viewports[0], report, options, steps);
    await inspectViewport(cdp, await openTarget(cdp), viewports[1], report, options, []);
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
