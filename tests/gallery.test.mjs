import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { parse, compileScript } from 'vue/compiler-sfc';
import { startGalleryServer } from '../gallery/serve.mjs';
import { loadPinnedPackages } from '../build/verify-lock.mjs';
import { buildGallery } from '../build/build-gallery.mjs';
import { prepareStudio } from '../build/consumer-pack.mjs';

const root = resolve(import.meta.dirname, '..');
const books = [
  ['工作台', '0.6.2', 'wb-button', 77, 'W'],
  ['AI', '0.4.0', 'ai-summary-card', 22, 'A'],
  ['官网', '0.4.2', 'portal-hero', 34, 'P'],
];
const control = (page, name) => page.locator('#asset-inspector #control-' + name);
const packageRadio = (page, name) => page.getByRole('radiogroup', { name: '切换消费包' })
  .getByRole('radio', { name, exact: true });
const workspaces = (page) => page.getByRole('navigation', { name: '设计工作区' });
const previewHeading = (page) => page.locator('#preview-view-panel > [data-preview-intro] h1');
const variantCards = (frame) => frame.locator('.specimen-variant-card[data-variant-state]');
const foundationCategory = (page, name) => page.getByRole('navigation', { name: '基础规范分类' })
  .getByRole('button', { name });
const foundationEntry = (page, key) => page.locator(`.foundation-canvas [data-foundation-entry="${key}"]`);

function frameOf(page) {
  // Resolve the sandboxed preview again after navigation and fullscreen changes.
  return page.frameLocator('#preview-view-panel .viewport-frame iframe');
}

async function waitForAsset(page, id) {
  const stage = frameOf(page).locator(`.renderer-stage[data-rendered-asset="${id}"]`);
  await stage.waitFor();
  return stage;
}
async function selectAsset(page, id) {
  await page.locator(`.asset-row[data-asset-id="${id}"]`).click();
  return waitForAsset(page, id);
}
async function checkPackageRail(page, label, version, mark) {
  const radio = packageRadio(page, label);
  await radio.and(page.locator('[aria-checked="true"]')).waitFor();
  assert.equal(await radio.getAttribute('tabindex'), '0');
  assert.equal(await page.locator('.package-switcher [tabindex="0"]').count(), 1);
  assert.equal(await page.locator('.brand-mark').textContent(), mark);
  assert.equal(await page.locator('.rail-release').textContent(), 'v' + version);
}
async function switchPackage(page, label, version, id, count, mark) {
  await packageRadio(page, label).click();
  await waitForAsset(page, id);
  await checkPackageRail(page, label, version, mark);
  assert.equal(await workspaces(page).getByRole('button', { name: '资产' }).getAttribute('aria-current'), 'page');
  assert.equal(await page.locator('.asset-row').count(), count);
  assert.equal(await page.locator('.asset-state-tag.is-released').count(), count);
  assert.equal(await page.getByRole('searchbox', { name: '搜索设计资产' }).inputValue(), '');
  assert.doesNotMatch(await page.locator('.library-panel').innerText(), /候选/);
}
function captureErrors(context) {
  const errors = [];
  const external = [];
  const http = [];
  context.on('request', (request) => {
    const url = new URL(request.url());
    if (!['http:', 'https:'].includes(url.protocol)) return;
    http.push(url.href);
    if (url.hostname !== '127.0.0.1') external.push(url.href);
  });
  context.on('page', (page) => {
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`HTTP ${response.status()} ${response.url()}`);
    });
  });
  return { errors, external, http };
}

function headingPosition(heading) {
  return heading.evaluate((element) => {
    const { x, y } = element.getBoundingClientRect();
    return { x, y };
  });
}

async function checkPreviewHeading(page, assetId) {
  const frame = frameOf(page);
  await page.evaluate(() => document.fonts.ready.then(() => null));
  const heading = previewHeading(page);
  const original = await heading.elementHandle();
  const position = await headingPosition(heading);
  try {
    for (const view of ['variants', 'api', 'code', 'preview']) {
      await page.locator('#preview-tab-' + view).click();
      if (view === 'preview' || view === 'variants') {
        await frame.locator(`[data-rendered-asset="${assetId}"][data-renderer-view="${view}"]`).waitFor();
        assert.equal(await frame.locator('[data-preview-intro]').count(), 0);
      } else {
        const documentBody = page.locator('#preview-view-panel .consumer-document');
        await documentBody.waitFor();
        if (assetId === 'wb-drawer' && view === 'api') {
          assert.ok(await documentBody.evaluate((element) => {
            element.scrollTop = element.scrollHeight;
            return element.scrollTop > 0;
          }), 'API content scrolls below the heading');
        }
      }
      assert.equal(await page.locator('#preview-view-panel [data-preview-intro]').count(), 1);
      assert.ok(await heading.evaluate((element, initial) => element === initial, original), assetId + ' heading remounted');
      assert.deepEqual(await headingPosition(heading), position, assetId + ' heading shifted in ' + view);
    }
  } finally {
    await original.dispose();
  }
}

async function checkLibraryLabels(page, count) {
  await page.evaluate(() => document.fonts.ready.then(() => null));
  const library = page.locator('#asset-library');
  const rows = library.locator('.asset-row');
  assert.equal(await rows.count(), count);
  const mismatched = await rows.evaluateAll((elements) => elements.filter((row) => {
    const title = row.querySelector('strong').textContent;
    const exportName = row.querySelector('small').textContent;
    return row.title !== title + ' · ' + exportName;
  }).map((row) => row.dataset.assetId));
  assert.deepEqual(mismatched, [], 'asset names match their full catalog labels');
  const clipped = await library.locator('.asset-row strong, .asset-row small, .category-label')
    .evaluateAll((elements) => elements.filter((element) =>
      element.clientWidth === 0 ||
      element.scrollWidth > element.clientWidth + 1 ||
      getComputedStyle(element).textOverflow === 'ellipsis' ||
      (element.matches('.category-label') && element.textContent !== element.closest('button').title))
      .map((element) => element.textContent));
  assert.deepEqual(clipped, [], 'asset and category labels fit');
}

async function checkFoundation(page, address, http) {
  const inspector = page.locator('#foundation-inspector');
  const source = inspector.locator('.source-card code');
  const theme = page.locator('.rail-tools').getByRole('button', { name: /切换到深色主题/ });
  await workspaces(page).getByRole('button', { name: '基础' }).click();
  await checkPackageRail(page, '工作台', '0.6.2', 'W');
  assert.equal(await workspaces(page).getByRole('button', { name: '基础' }).getAttribute('aria-current'), 'page');
  assert.equal(await page.locator('#asset-inspector').count(), 0);
  for (const [name, key] of [
    [/字体/, 'font-body-m'], [/间距/, 'spacing-component-md'], [/圆角与阴影/, 'shadow-base'],
  ]) {
    await foundationCategory(page, name).click();
    await foundationEntry(page, key).click();
    assert.equal(await inspector.getByRole('heading', { name: key, exact: true }).isVisible(), true);
    assert.equal(await inspector.locator('.runtime-value').count() > 0, true);
  }
  await foundationCategory(page, /字体/).click();
  await foundationEntry(page, 'font-family-sans-zh').click();
  assert.match(await inspector.getByRole('region', { name: '字体族' }).innerText(), /鸿蒙黑体/);
  await foundationCategory(page, /颜色/).click();
  const brand = foundationEntry(page, 'color-brand');
  await brand.click();
  assert.equal(await source.textContent(), '@workbench/ui-vue3/tokens.json');
  assert.equal(await brand.locator('.color-pair i').first().evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(199, 0, 11)');
  assert.deepEqual(await inspector.locator('.runtime-value dt').allTextContents(), ['浅色', '深色']);
  if (http) {
    await inspector.getByRole('button', { name: '复制变量名' }).click();
    await inspector.getByRole('button', { name: '已复制', exact: true }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '--wb-color-brand');
  }
  await foundationCategory(page, /图标/).click();
  const icons = page.locator('.foundation-canvas [data-foundation-entry^="icon:"]');
  await icons.first().locator('svg').waitFor();
  assert.equal(await icons.count(), 48);
  await page.getByRole('button', { name: '下一页图标' }).click();
  assert.match(await page.getByRole('navigation', { name: '图标分页' }).innerText(), /2 \/ 26/);
  await page.getByRole('button', { name: '上一页图标' }).click();
  assert.match(await page.getByRole('navigation', { name: '图标分页' }).innerText(), /1 \/ 26/);

  await packageRadio(page, '工作台').press('ArrowDown');
  await checkPackageRail(page, 'AI', '0.4.0', 'A');
  assert.equal(await packageRadio(page, 'AI').evaluate((el) => document.activeElement === el), true);
  assert.equal(await icons.count(), 40);
  const floating = foundationEntry(page, 'icon:floating');
  await floating.click();
  assert.match(await floating.locator('.foundation-icon-mask').evaluate((el) => getComputedStyle(el).maskImage), /data:image\/svg\+xml;base64/);
  assert.equal(await source.textContent(), 'huawei-partner-ai-ui/assets/icons/panel-floating.svg');
  const search = page.getByRole('searchbox', { name: '搜索基础规范' });
  await search.fill('welcome');
  assert.equal(await icons.count(), 3);
  assert.ok(await icons.first().locator('img').evaluate((img) => img.complete && img.naturalWidth > 0));
  await search.press('Escape');
  assert.equal(await search.inputValue(), '');
  await foundationCategory(page, /颜色/).click();
  await foundationEntry(page, '--partner-ai-accent').click();
  assert.equal(await source.textContent(), 'huawei-partner-ai-ui/styles.css');
  await foundationEntry(page, '--partner-ai-panel-bg').click();
  const [light, dark] = await inspector.locator('.runtime-value dd').allTextContents();
  assert.notEqual(light, dark);
  await theme.click();
  assert.equal(await inspector.locator('.is-current-theme dt').textContent(), '深色');
  await page.locator('.rail-tools').getByRole('button', { name: /切换到浅色主题/ }).click();

  await packageRadio(page, '官网').click();
  await checkPackageRail(page, '官网', '0.4.2', 'P');
  await foundationEntry(page, '--wb-color-brand').click();
  assert.equal(await source.textContent(), '@workbench/ui-vue3/tokens.json');
  await foundationCategory(page, /间距/).click();
  await foundationEntry(page, '--wb-layout-grid-max-width').click();
  assert.equal(await source.textContent(), '@workbench/ui-vue3/profiles/portal.json');
  assert.deepEqual(await inspector.locator('.runtime-value dd').allTextContents(), ['1600px', '1600px']);
  await foundationEntry(page, '--portal-page-edge').click();
  assert.equal(await source.textContent(), 'huawei-partner-portal-ui/styles.css');
  assert.ok((await inspector.locator('.runtime-value dd').allTextContents()).includes('16px'));
  await foundationCategory(page, /图标/).click();
  assert.equal(await icons.count(), 6);
  for (const icon of await icons.all()) await icon.locator('svg').waitFor();
  await icons.first().click();
  assert.equal(await source.textContent(), '@workbench/ui-vue3/icons.json');
  assert.equal(await inspector.getByRole('button', { name: '复制图标名称' }).isVisible(), true);
  assert.equal(await inspector.locator('input, select, textarea').count(), 0);
  assert.equal(new URL(page.url()).searchParams.get('section'), 'icons');
  assert.ok(new URL(page.url()).searchParams.get('token').startsWith('icon:'));
  await packageRadio(page, '官网').press('ArrowUp');
  await checkPackageRail(page, 'AI', '0.4.0', 'A');
  assert.equal(await icons.count(), 40);

  const link = new URL(address);
  link.search = new URLSearchParams({ mode: 'foundation', package: 'portal', section: 'spacing', token: '--portal-max-width', width: '555' });
  if (http) {
    await page.getByRole('button', { name: '复制链接', exact: true }).click();
    await page.getByRole('button', { name: '已复制链接' }).waitFor();
    const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    assert.equal(copied.searchParams.get('mode'), 'foundation');
    assert.equal(copied.searchParams.get('package'), 'ai-ui');
  }
  await page.goto(link.href);
  await inspector.getByRole('heading', { name: '--portal-max-width', exact: true }).waitFor();
  assert.equal(await page.locator('html').getAttribute('data-wb-profile'), 'workbench');
  assert.deepEqual(await inspector.locator('.runtime-value dd').allTextContents(), ['1600px', '1600px']);
  await workspaces(page).getByRole('button', { name: '资产' }).click();
  await waitForAsset(page, 'portal-hero');
  assert.equal(await control(page, 'viewport-width').inputValue(), '555');
  await control(page, 'viewport-width').selectOption('');
  assert.equal(new URL(page.url()).searchParams.has('mode'), false);
}

async function checkControls(page) {
  const frame = frameOf(page);
  const grid = await page.locator('.studio-shell').evaluate((shell) =>
    getComputedStyle(shell).gridTemplateColumns.split(' '));
  assert.equal(grid[0], '56px');
  assert.equal(grid[1], '288px');
  assert.equal(grid[3], '296px');
  assert.equal(await page.locator('.workspace-toolbar').evaluate((element) => element.clientHeight), 50);
  await page.getByRole('button', { name: '收起资产库' }).click();
  assert.equal(await page.getByRole('button', { name: '展开资产库' }).evaluate((element) => document.activeElement === element), true);
  await page.getByRole('button', { name: '展开资产库' }).click();
  await page.getByRole('button', { name: '收起检查器' }).click();
  assert.equal(await page.locator('#asset-inspector').isVisible(), false);
  await page.getByRole('button', { name: '展开检查器' }).click();
  assert.equal(await page.locator('#asset-inspector').isVisible(), true);
  const controls = page.locator('#asset-inspector .preview-controls');
  const order = await controls.locator(':scope > .inspector-section')
    .evaluateAll((sections) => sections.map((section) => section.querySelector('h2, label').textContent));
  assert.deepEqual(order, ['预设状态', '组件属性', '画布宽度']);
  assert.doesNotMatch(await controls.innerText(), /预览主题|取值方案|画布与环境/);
  assert.equal(await controls.getByRole('slider').count(), 0);
  assert.deepEqual(await control(page, 'viewport-width').locator('option').allTextContents(),
    ['自适应', '1280px', '1024px', '768px', '480px', '390px', '320px']);
  assert.equal(await page.locator('.rail-tools [data-value-profile-toggle]').count(), 1);
  const category = page.locator('#asset-library .category-row').filter({ hasText: '区块' });
  await category.click();
  assert.equal(await page.locator('[data-asset-id=wb-button]').count(), 0);
  await page.locator('#asset-library .category-row').filter({ hasText: '全部' }).click();
  const group = page.locator('[data-asset-group=basic] .asset-group-toggle');
  await group.click();
  assert.equal(await page.locator('[data-asset-id=wb-button]').isVisible(), false);
  await group.click();
  await checkPreviewHeading(page, 'wb-button');

  const button = frame.getByRole('button', { name: '创建申请', exact: true });
  await button.click();
  await frame.getByRole('status').filter({ hasText: '申请已创建' }).waitFor();
  await control(page, 'appearance').selectOption({ label: '次要' });
  await frame.locator('.wb-button--secondary').waitFor();
  await control(page, 'disabled').check();
  await frame.locator('.wb-button[disabled]').waitFor();
  await control(page, 'slotText').fill('提交伙伴申请');
  await frame.getByRole('button', { name: '提交伙伴申请', exact: true }).waitFor();
  const tab = page.getByRole('tab', { name: '组件预览' });
  await tab.focus();
  await tab.press('ArrowRight');
  const variants = page.getByRole('tab', { name: '变体与状态' });
  assert.equal(await variants.getAttribute('aria-selected'), 'true');
  assert.equal(await variants.getAttribute('id'), await page.getByRole('tabpanel').getAttribute('aria-labelledby'));
  await frame.getByRole('region', { name: '正式包便携示例' }).getByRole('button', { name: '创建申请' }).waitFor();
  const cards = variantCards(frame);
  assert.deepEqual(await cards.locator(':scope > h2').allTextContents(), ['主要按钮', '次要按钮', '文字按钮', '禁用']);
  assert.equal(await frame.locator('#variant-states').count(), 0);
  const secondary = frame.getByRole('region', { name: '次要按钮' });
  await secondary.getByRole('button', { name: '创建申请' }).click();
  await secondary.getByRole('status').filter({ hasText: '申请已创建' }).waitFor();
  assert.equal(await frame.getByRole('region', { name: '主要按钮' }).getByRole('status').count(), 0);
  assert.ok(await frame.getByRole('region', { name: '禁用' }).getByRole('button').isDisabled());
  await variants.press('ArrowRight');
  await page.getByRole('table', { name: '组件公开属性' }).waitFor();
  await page.getByRole('tab', { name: '使用规范与 API' }).press('ArrowRight');
  const snippet = await page.locator('.consumer-code').innerText();
  assert.match(snippet, /"appearance": "secondary"/);
  assert.match(snippet, /"disabled": true/);
  assert.match(snippet, /提交伙伴申请/);
  const { descriptor, errors } = parse(snippet, { filename: 'StudioButton.vue' });
  assert.deepEqual(errors, []);
  assert.ok(compileScript(descriptor, { id: 'gallery-test', inlineTemplate: true }).content);
  await page.getByRole('button', { name: '重置配置' }).click();
  await tab.click();
  await frame.locator('.wb-button--primary:not([disabled])').waitFor();
}

async function checkDrawer(page) {
  const frame = frameOf(page);
  const heading = previewHeading(page);
  const original = await heading.elementHandle();
  const position = await headingPosition(heading);
  await selectAsset(page, 'wb-drawer');
  const viewport = page.locator('.viewport-frame.page-preview-frame');
  await viewport.waitFor();
  assert.equal(await heading.textContent(), '抽屉');
  assert.ok(await heading.evaluate((element, initial) => element === initial, original));
  assert.deepEqual(await headingPosition(heading), position);
  await original.dispose();
  await checkPreviewHeading(page, 'wb-drawer');
  const dialog = frame.getByRole('dialog');
  await dialog.waitFor();
  assert.ok(await dialog.getByRole('heading', { name: '编辑服务通知', exact: true }).evaluate((heading) => {
    const { x, y, width, height } = heading.getBoundingClientRect();
    const point = heading.ownerDocument.elementFromPoint(x + width / 2, y + height / 2);
    return point?.closest('[role=dialog]') === heading.closest('[role=dialog]');
  }), 'the page navigation remains beneath the drawer title');
  assert.equal(await control(page, 'modelValue').isChecked(), true);
  await control(page, 'modelValue').uncheck();
  await dialog.waitFor({ state: 'hidden' });
  await frame.getByRole('button', { name: '编辑服务通知' }).click();
  await dialog.waitFor();
  await page.locator('#control-modelValue:checked').waitFor();
  await control(page, 'title').fill('续签提醒配置');
  await dialog.getByText('续签提醒配置', { exact: true }).waitFor();
  await control(page, 'panelSize').fill('360px');
  await frame.locator('.wb-drawer--right[style*="360px"]').waitFor();
  assert.equal(Math.round((await dialog.boundingBox()).width), 360);
  await control(page, 'panelSize').fill('');
  await control(page, 'placement').selectOption({ label: '底部' });
  await frame.locator('.wb-drawer--bottom').waitFor();
  const box = await viewport.boundingBox();
  const right = await page.locator('#asset-inspector').boundingBox();
  const panel = await dialog.boundingBox();
  assert.ok(panel.x + panel.width <= right.x + 1, 'dialog is clipped to the specimen, outside the inspector');
  assert.ok(Math.abs(panel.y + panel.height - (box.y + box.height)) <= 2);
  await dialog.getByRole('button', { name: '关闭抽屉' }).click();
  await page.locator('#control-modelValue:not(:checked)').waitFor();
  await control(page, 'modelValue').check();
  await dialog.waitFor();
  await selectAsset(page, 'wb-modal');
  await frame.getByRole('dialog').getByText('编辑联系人', { exact: true }).waitFor();
  await control(page, 'size').selectOption({ label: 's' });
  await frame.locator('.wb-modal--s').waitFor();
}

async function checkOverlayCards(page, id, examples) {
  await selectAsset(page, id);
  await page.locator('#preview-tab-variants').click();
  const frame = frameOf(page);
  await frame.locator('[data-renderer-view="variants"]').waitFor();
  const cards = variantCards(frame);
  const expected = await page.locator('#preview-states button').evaluateAll((buttons) => buttons.map((button) => button.value));
  assert.deepEqual(await cards.evaluateAll((cards) => cards.map((card) => card.dataset.variantState)), expected);

  const dialog = frame.getByRole('dialog');
  await dialog.waitFor({ state: 'hidden' });
  for (const [state, trigger, marker, close] of examples) {
    await frame.locator(`[data-variant-state="${state}"]`).getByRole('button', { name: trigger, exact: true }).click();
    await frame.locator(marker).waitFor();
    assert.equal(await dialog.count(), 1, id + ' opened multiple overlays');
    await dialog.getByRole('button', { name: close, exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
  }
}

async function checkIsolation(page) {
  const frame = frameOf(page);
  const host = page.locator('html');
  const selectors = [
    'body', '.studio-shell', '.workspace-switcher button', '.rail-tools button', '#asset-library h1',
    '#asset-library .asset-navigation', '#asset-library .category-row', '#asset-library .asset-row', '.workspace-toolbar',
    '.preview-view-tabs button', '#preview-view-panel h1', '.statusbar', '#asset-inspector h2',
    '#asset-inspector .studio-panel-footer button',
  ];
  const measurements = () => page.evaluate((selectors) => selectors.map((selector) => {
    const element = document.querySelector(selector);
    const { fontSize, fontFamily, padding, gap, gridTemplateColumns } = getComputedStyle(element);
    const panelTracks = element.matches('.studio-shell, .workspace-toolbar, .asset-navigation') ? gridTemplateColumns : null;
    return [fontSize, fontFamily, padding, gap, panelTracks,
      element.matches('button') ? element.getBoundingClientRect().height : null];
  }), selectors);
  const styleOwnership = (root) => root.evaluate((html) => {
    const rules = [...html.ownerDocument.styleSheets].flatMap((sheet) => [...sheet.cssRules]);
    return ['.studio-shell', '.pt-hero', '.ai-summary-card', '.tr-layout'].map((selector) =>
      rules.some((rule) => rule.selectorText?.includes(selector)));
  });
  assert.equal(await host.getAttribute('data-wb-profile'), 'workbench');
  await page.evaluate(() => {
    window.profileMutations = 0;
    const observer = new MutationObserver((changes) => { window.profileMutations += changes.length; });
    observer.observe(document.documentElement, { attributeFilter: ['data-wb-profile'] });
  });
  const baseline = await measurements();
  const hostFontSize = await host.evaluate(() => getComputedStyle(document.body).fontSize);
  for (const book of books.slice(1)) {
    const expected = book[0] === '官网' ? 'portal' : 'workbench';
    await switchPackage(page, ...book);
    await frame.locator('html[data-wb-profile="' + expected + '"]').waitFor();
    assert.equal(await host.getAttribute('data-wb-profile'), 'workbench');
    assert.deepEqual(await measurements(), baseline, book[0] + ' changed Studio chrome');
  }
  const portal = frame.locator('html[data-wb-profile="portal"]');
  assert.equal(await portal.evaluate(() => getComputedStyle(document.body).fontSize), '16px');
  assert.notEqual(hostFontSize, '16px');
  assert.deepEqual(await styleOwnership(host), [true, false, false, false]);
  assert.deepEqual(await styleOwnership(portal), [false, true, true, true]);
  assert.ok(await portal.evaluate((html) => {
    const plain = html.ownerDocument.createElement('span');
    const bold = html.ownerDocument.createElement('strong');
    plain.textContent = 'Regular';
    bold.textContent = 'Bold';
    plain.append(bold);
    html.ownerDocument.body.append(plain);
    const normalWeight = Number(getComputedStyle(plain).fontWeight);
    const boldWeight = Number(getComputedStyle(bold).fontWeight);
    plain.remove();
    return boldWeight >= 600 && boldWeight > normalWeight;
  }), 'renderer applies native strong weight outside library components');
  const toggle = page.locator('[data-value-profile-toggle]');
  await toggle.click();
  await frame.locator('html[data-wb-profile="workbench"]').waitFor();
  assert.deepEqual(await measurements(), baseline);
  await toggle.click();
  await portal.waitFor();
  assert.deepEqual(await measurements(), baseline);
  assert.equal(await page.evaluate(() => window.profileMutations), 0);
  await switchPackage(page, ...books[0]);
}

async function checkAi(page) {
  const frame = frameOf(page);
  await switchPackage(page, ...books[1]);
  assert.equal(await frame.locator('.renderer-stage--ai').evaluate((el) => getComputedStyle(el).backgroundColor),
    'rgb(255, 255, 255)');
  assert.match(await control(page, 'text').inputValue(), /先核对协议材料与负责人/);
  const reply = frame.locator('.specimen-ai-reply.partner-ai-card-theme');
  assert.equal(Math.round((await reply.boundingBox()).width), 420);
  assert.equal(await reply.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)');
  await control(page, 'text').fill('当前有 5 份核心协议等待续签。');
  await frame.locator('.ai-summary-card').getByText('当前有 5 份核心协议等待续签。').waitFor();
  await page.getByRole('button', { name: '激励申报摘要' }).click();
  await frame.locator('.ai-summary-card').getByText(/华东区有 12 笔渠道激励/).waitFor();
  await selectAsset(page, 'workspace-smart-card');
  await checkPreviewHeading(page, 'workspace-smart-card');
  await page.locator('#preview-tab-variants').click();
  await frame.locator('[data-renderer-view="variants"]').waitFor();
  assert.deepEqual(await variantCards(frame).locator(':scope > h2').allTextContents(),
    ['协议到期提醒', '工作区内嵌']);
  await frame.getByRole('region', { name: '协议到期提醒' }).locator('.workspace-smart-card--outlined').waitFor();
  const embedded = frame.getByRole('region', { name: '工作区内嵌' }).locator('.specimen-ai-workspace-card');
  await embedded.locator('.workspace-smart-card--embedded').waitFor();
  assert.equal(await embedded.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)');
  assert.equal(await frame.locator('.renderer-stage--ai').evaluate((el) => getComputedStyle(el).backgroundColor),
    'rgb(255, 255, 255)');
  await page.locator('#preview-tab-preview').click();
  await frame.locator('[data-renderer-view="preview"]').waitFor();
  const smartCard = frame.locator('.workspace-smart-card');
  await smartCard.locator('.workspace-smart-tag').getByText('待核对', { exact: true }).waitFor();
  assert.match(await control(page, 'tag').inputValue(), /2份协议/);
  await control(page, 'title').fill('本周伙伴重点关注');
  await smartCard.getByText('本周伙伴重点关注').waitFor();
  await page.getByRole('button', { name: '工作区内嵌' }).click();
  await frame.locator('.specimen-ai-workspace-card > .workspace-smart-card--embedded').waitFor();
  assert.equal(await frame.locator('.specimen-ai-workspace-card').evaluate((el) => getComputedStyle(el).backgroundColor),
    'rgb(255, 255, 255)');
  await selectAsset(page, 'workspace-smart-tabs');
  await frame.getByRole('tab', { name: '协议数据' }).click();
  await frame.getByRole('tabpanel').getByText('云资源服务框架协议').waitFor();
  await selectAsset(page, 'agreement-table');
  const agreementTable = frame.locator('.agreement-table');
  assert.equal(await agreementTable.evaluate((el) => getComputedStyle(el).borderRadius), '0px');
  await agreementTable.getByText('北辰数字科技有限公司').waitFor();

  const sidebar = frame.locator('[data-assistant-window="sidebar"][data-window-mode="sidebar"]');
  await selectAsset(page, 'chat-panel');
  for (const width of ['768', '480']) {
    await control(page, 'viewport-width').selectOption(width);
    await page.getByText('目标画布 ' + width + 'px').waitFor();
    const actual = await sidebar.evaluate((el) => ({
      viewport: innerWidth, width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height,
      expectedHeight: Math.min(innerHeight * 0.72, 720),
    }));
    assert.equal(actual.viewport, Number(width));
    assert.equal(actual.width, 420);
    assert.ok(Math.abs(actual.height - actual.expectedHeight) <= 1);
  }
  const chat = sidebar.locator('.chat-panel');
  await chat.locator('.ai-summary-card').waitFor();
  await chat.locator('.business-navigation-card').waitFor();
  await chat.locator('.intent-clarification').waitFor();
  await chat.locator('.information-sources').waitFor();
  await page.getByRole('button', { name: '欢迎页' }).click();
  await chat.getByText('办理指引', { exact: true }).waitFor();
  await page.getByRole('button', { name: '异常重试' }).click();
  await chat.getByText('续签资料暂时无法读取，请重试。').waitFor();
  await frame.getByRole('button', { name: '重试示例', exact: true }).click();
  await chat.locator('.ai-summary-card').waitFor();
  await control(page, 'viewport-width').selectOption('390');
  await page.getByText('目标画布 390px').waitFor();
  await frame.locator('html').evaluate(() => new Promise((resolve, reject) => {
    const start = performance.now();
    function check() {
      if (window.innerWidth === 390) resolve();
      else if (performance.now() - start > 3000) reject(new Error('Unexpected viewport ' + window.innerWidth));
      else requestAnimationFrame(check);
    }
    check();
  }));
  assert.ok((await sidebar.boundingBox()).width < 390);

  await selectAsset(page, 'agreement-assistant-panel');
  await sidebar.getByText('办理指引', { exact: true }).waitFor();
  await sidebar.getByText('查看协议', { exact: true }).click();
  await sidebar.locator('.agreement-table').waitFor();

  await control(page, 'viewport-width').selectOption('480');
  await selectAsset(page, 'conversation-history-panel');
  const history = frame.locator('.conversation-history-panel:popover-open');
  const historyButton = sidebar.getByRole('button', { name: '历史记录' });
  await control(page, 'open').check();
  await history.getByText('本月待续签的伙伴协议').waitFor();
  const popup = await history.boundingBox();
  const panel = await sidebar.boundingBox();
  assert.ok(popup.x >= panel.x && popup.x + popup.width <= panel.x + panel.width);
  assert.ok(popup.y >= panel.y && popup.y + popup.height <= panel.y + panel.height);
  assert.equal(await historyButton.getAttribute('aria-expanded'), 'true');
  await control(page, 'open').uncheck();
  await history.waitFor({ state: 'hidden' });
  await historyButton.click();
  await history.waitFor();

  await control(page, 'viewport-width').selectOption('768');
  await selectAsset(page, 'assistant-host-layout');
  const host = frame.locator('.partner-assistant-host');
  await host.getByRole('banner', { name: 'PWP伙伴工作台顶部导航' }).waitFor();
  await host.locator('.partner-assistant-business .agreement-table').waitFor();
  await host.locator('[data-assistant-window][data-window-mode="sidebar"] .chat-panel').waitFor();
  const businessWidth = () => host.locator('.partner-assistant-workspace').evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((animation) => animation.finished.catch(() => {})));
    return Math.round(el.querySelector('.partner-assistant-business').getBoundingClientRect().width);
  });
  const pushed = await businessWidth();
  await control(page, 'sidebarBehavior').selectOption({ label: '覆盖' });
  await host.and(frame.locator('[data-sidebar-behavior="overlay"]')).waitFor();
  assert.ok(await businessWidth() > pushed + 400);
  await control(page, 'windowMode').selectOption({ label: '悬浮' });
  await host.locator('[data-assistant-window][data-window-mode="floating"] .chat-panel').waitFor();
  await control(page, 'open').uncheck();
  await host.locator('[data-assistant-window][aria-hidden="true"]').waitFor({ state: 'attached' });
  await host.getByRole('button', { name: '打开助手' }).click();
  await host.and(frame.locator('.is-open')).waitFor();
  await control(page, 'viewport-width').selectOption('');

  await selectAsset(page, 'intent-clarification');
  await frame.locator('.intent-clarification').getByRole('button').first().waitFor();
  await control(page, 'options').fill(JSON.stringify([{ id: 'new', label: '查看二期协议' }]));
  const intent = frame.locator('.intent-clarification').getByRole('button', { name: '查看二期协议' });
  await intent.waitFor();
  await control(page, 'disabled').check();
  await frame.locator('.intent-clarification [aria-disabled=true][tabindex="-1"]').waitFor();
  assert.equal(await intent.isDisabled(), true);
  await selectAsset(page, 'business-table');
  await frame.locator('.business-table').getByText('云资源服务框架协议').waitFor();
  await selectAsset(page, 'business-overlay-host');
  await frame.getByRole('button', { name: '打开作业区浮层' }).click();
  const regional = frame.getByRole('dialog', { name: '续签材料核对' });
  await regional.waitFor();
  assert.equal(await regional.getAttribute('aria-modal'), 'false');
  await frame.locator('.specimen-ai-region[inert]').waitFor({ state: 'attached' });
  assert.equal(await frame.getByRole('banner', { name: 'PWP伙伴工作台顶部导航' }).isVisible(), true);
  await regional.getByRole('button', { name: '关闭' }).click();
  await regional.waitFor({ state: 'hidden' });
  await selectAsset(page, 'ui-dialog');
  await frame.getByRole('button', { name: '更新续签负责人' }).click();
  await frame.getByRole('dialog').waitFor();
  await page.locator('#control-modelValue:checked').waitFor();
  await control(page, 'modelValue').uncheck();
  await frame.getByRole('dialog').waitFor({ state: 'hidden' });
  await checkOverlayCards(page, 'ui-dialog', [
    ['drawer', '更新续签负责人', '.ui-dialog--drawer[open]', '取消'],
    ['region', '更新续签负责人', '.ui-dialog--region[open]', '取消'],
  ]);
}

async function checkSegmentInsets(frame, labels) {
  const track = frame.locator('.wb-tabs--segment > .wb-tabs__list');
  for (const label of labels) {
    await track.getByRole('tab', { name: label, exact: true }).click();
    const geometry = await track.evaluate(async (list) => {
      const highlight = list.querySelector('.wb-tabs__segment-highlight');
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await Promise.allSettled(highlight.getAnimations().map((animation) => animation.finished));
      const tab = list.querySelector('[aria-selected="true"]');
      const outer = list.getBoundingClientRect();
      const inner = highlight.getBoundingClientRect();
      const selected = tab.getBoundingClientRect();
      return {
        label: tab.textContent.trim(),
        height: outer.height,
        top: inner.top - outer.top,
        bottom: outer.bottom - inner.bottom,
        offset: selected.top - inner.top,
        heightDelta: selected.height - inner.height,
      };
    });
    assert.deepEqual(geometry, { label, height: 32, top: 2, bottom: 2, offset: 0, heightDelta: 0 });
  }
}

async function checkPortal(page) {
  const frame = frameOf(page);
  await page.getByRole('searchbox', { name: '搜索设计资产' }).fill('不存在的资源');
  await page.getByText('没有匹配的资产').waitFor();
  await switchPackage(page, ...books[2]);
  const hero = frame.locator('.pt-hero__inner');
  assert.equal(await control(page, 'title').inputValue(), '华为伙伴能力发展与赋能中心');
  assert.match(await control(page, 'subtitle').inputValue(), /按角色探索成长路径/);
  await control(page, 'viewport-width').selectOption('390');
  await page.getByText('目标画布 390px').waitFor();
  await checkPreviewHeading(page, 'portal-hero');
  assert.equal(await frame.locator('html').getAttribute('data-wb-profile'), 'portal');
  assert.equal(await frame.locator('html').evaluate((el) => el.ownerDocument.defaultView.innerWidth), 390);
  const grid = await hero.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' '));
  assert.equal(grid.length, 1);
  assert.equal(await page.locator('.viewport-frame').evaluate((element) => getComputedStyle(element).outlineStyle), 'dashed');
  await selectAsset(page, 'portal-quick-links');
  await frame.locator('.pt-quick-links').getByRole('link', { name: '课程学习' }).waitFor();
  await control(page, 'ariaLabel').fill('伙伴在线学习入口');
  await frame.getByRole('navigation', { name: '伙伴在线学习入口' }).waitFor();
  await control(page, 'items').fill(JSON.stringify([{ label: '实训日历', href: '#calendar' }]));
  await frame.getByRole('link', { name: '实训日历' }).waitFor();
  await selectAsset(page, 'portal-hero');
  const samples = page.getByRole('button', { name: /楼层样板/ });
  await samples.click();
  assert.equal(await page.locator('.asset-row').count(), 15);
  await selectAsset(page, 'sample-role-learning');
  await checkSegmentInsets(frame, ['初级', '进阶']);
  await frame.getByText('联合方案报价').waitFor();
  await selectAsset(page, 'sample-supply-flow');
  await checkSegmentInsets(frame, ['发货', '退货']);
  await selectAsset(page, 'sample-tier-comparison');
  await frame.getByRole('button', { name: /查看权益.*银牌/ }).click();
  await frame.getByText('未列明').waitFor();
  await page.getByRole('tab', { name: '组装与验收' }).click();
  await page.getByText('样板依赖').waitFor();
  await page.getByRole('tab', { name: '可移植代码' }).click();
  assert.match(await page.locator('.consumer-code').innerText(), /PortalTierCards/);
  await page.getByRole('tab', { name: '样板预览' }).click();
  await frame.getByText('未列明').waitFor();
  await page.locator('.category-row').first().click();
  await selectAsset(page, 'portal-hero');
  await control(page, 'title').fill('伙伴联合赋能计划');
  await page.locator('.rail-tools').getByRole('button', { name: '切换到深色主题' }).click();
  await frame.locator('[data-wb-theme=dark]').waitFor();
  await frame.locator('.pt-hero').getByText('伙伴联合赋能计划').waitFor();
}

async function sweepAssets(page) {
  const renderer = frameOf(page).locator('body');
  let checked = 0;
  for (const [label, version, id, count] of books) {
    await packageRadio(page, label).click();
    const ids = await page.locator('.asset-row').evaluateAll((rows) => rows.map((row) => row.dataset.assetId));
    assert.equal(ids.length, count);
    await checkLibraryLabels(page, count);
    for (const assetId of ids) {
      await page.locator(`.asset-row[data-asset-id="${assetId}"]`).evaluate((row) => row.click());
      // Wait in the renderer document so the opaque file iframe needs just one
      // round trip per asset. The click still uses the catalog's real handler.
      const mounted = await renderer.evaluate((_, assetId) => new Promise((resolve, reject) => {
        const inspect = () => {
          const stage = document.querySelector('.renderer-stage');
          if (stage?.dataset.renderedAsset !== assetId || stage.querySelector('[data-icon-loading=true]')) return;
          observer.disconnect();
          clearTimeout(timeout);
          resolve({
            hasContent: stage.children.length > 0,
            localImages: [...document.images].every((img) => {
              const src = img.getAttribute('src');
              return src && !/^(https?:)?\/\//.test(src);
            }),
          });
        };
        const observer = new MutationObserver(inspect);
        const timeout = setTimeout(() => {
          observer.disconnect();
          reject(new Error(`Renderer did not settle for ${assetId}`));
        }, 8000);
        observer.observe(document.body, { attributes: true, childList: true, subtree: true });
        inspect();
      }), assetId);
      assert.ok(mounted.hasContent, `empty ${assetId}`);
      assert.ok(mounted.localImages, `network image in ${assetId}`);
      checked += 1;
    }
    assert.deepEqual(await page.locator('.asset-state-tag').first().getAttribute('data-published-version'), version);
    assert.ok(await page.locator(`[data-asset-id="${id}"]`).count());
  }
  assert.equal(checked, 133);
}

test('locked Consumer Studio builds an HTTP renderer and one self-contained offline entry', async (t) => {
  const { lock, packages } = loadPinnedPackages(root);
  const outDir = await prepareStudio(root);
  await assert.rejects(buildGallery({ root, lock: { ...lock, buildDate: '2000-01-01' }, packages, outDir }),
    /GALLERY_LOCK_IDENTITY_MISMATCH/);
  const { entries, previews, initialBytes, dynamicBytes, totalBytes, runtime, foundation } =
    JSON.parse(readFileSync(resolve(outDir, 'metrics.json'), 'utf8'));
  assert.equal(entries, 133);
  assert.equal(previews, entries);
  assert.equal(initialBytes + dynamicBytes, totalBytes);
  assert.deepEqual(runtime, { version: '3.5.42', vueCopies: 1, coreCopies: 1, domCopies: 1 });
  assert.deepEqual(foundation['@workbench/ui-vue3'], { tokens: 169, icons: 1205 });
  assert.deepEqual(foundation['huawei-partner-ai-ui'], { tokens: 434, icons: 40 });
  assert.deepEqual(foundation['huawei-partner-portal-ui'], { tokens: 107, icons: 6 });
  const file = resolve(outDir, 'studio-standalone.html');
  const standalone = readFileSync(file, 'utf8');
  assert.equal([...standalone.matchAll(/"H4sI[A-Za-z0-9+/=]+"/g)].length, 5);
  const server = await startGalleryServer({ root: outDir, port: 0 });
  t.after(() => new Promise((done) => server.close(done)));
  const baseURL = `http://127.0.0.1:${server.address().port}/`;
  assert.equal((await fetch(new URL('/missing-file', baseURL))).status, 404);
  assert.equal((await fetch(new URL('/index.html', baseURL), { method: 'POST' })).status, 405);
  assert.equal((await fetch(new URL('/renderer.html', baseURL))).status, 200);

  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  for (const mode of ['HTTP', 'file']) {
    await t.test(mode, async () => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const { errors, external, http } = captureErrors(context);
      try {
        if (mode === 'file') await context.setOffline(true);
        else await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL });
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        const address = mode === 'HTTP' ? baseURL : pathToFileURL(file).href;
        await page.goto(address);
        await waitForAsset(page, books[0][2]);
        if (mode === 'file') {
          const iframe = page.locator('#preview-view-panel .viewport-frame iframe');
          assert.equal(await iframe.getAttribute('sandbox'), 'allow-scripts');
          assert.match(await iframe.getAttribute('src'), /^blob:/);
          assert.equal(await iframe.getAttribute('srcdoc'), null);
          assert.equal(await frameOf(page).locator('body').evaluate(() => self.origin), 'null');
        }
        assert.equal(await workspaces(page).getByRole('button', { name: '资产' }).getAttribute('aria-current'), 'page');
        await checkFoundation(page, address, mode === 'HTTP');
        await switchPackage(page, ...books[0]);
        await checkIsolation(page);
        await checkControls(page);
        await checkDrawer(page);
        await checkOverlayCards(page, 'wb-drawer', [
          ['placement-bottom', '编辑服务通知', '.wb-drawer--bottom', '关闭抽屉'],
          ['placement-right', '编辑服务通知', '.wb-drawer--right', '关闭抽屉'],
        ]);
        await checkOverlayCards(page, 'wb-modal', [
          ['size-s', '编辑联系人', '.wb-modal--s', '关闭对话框'],
        ]);
        await checkOverlayCards(page, 'wb-feedback-dialog', [
          ['demoState-warning', '查看导入结果', '[data-feedback-type="warning"]', '关闭'],
        ]);
        await checkAi(page);
        await checkPortal(page);
        if (mode === 'HTTP') {
          await page.getByRole('button', { name: '复制链接' }).click();
          await page.getByRole('button', { name: '已复制链接' }).waitFor();
          const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()));
          assert.equal(copied.searchParams.get('package'), 'portal');
          assert.equal(copied.searchParams.get('id'), 'portal-hero');
          assert.equal(copied.searchParams.get('state'), 'default');
          assert.equal(JSON.parse(copied.searchParams.get('props')).title, '伙伴联合赋能计划');
          const [popup] = await Promise.all([
            context.waitForEvent('page'), page.getByRole('link', { name: '整页预览' }).click(),
          ]);
          await popup.locator('.pt-hero').getByText('伙伴联合赋能计划').waitFor();
          const params = new URL(popup.url()).searchParams;
          assert.equal(params.get('id'), 'portal-hero');
          assert.equal(params.get('standalone'), '1');
          assert.equal(params.get('valueProfile'), 'portal');
          assert.equal(params.get('width'), '390');
          assert.equal(await popup.locator('html').getAttribute('data-wb-theme'), 'dark');
          assert.equal(await popup.locator('html').getAttribute('data-wb-profile'), 'portal');
          assert.equal(await page.locator('html').getAttribute('data-wb-profile'), 'workbench');
          await popup.close();
          await control(page, 'viewport-width').selectOption('');
          await sweepAssets(page);
        } else {
          await page.getByRole('button', { name: '整页预览' }).click();
          const full = page.frameLocator('.consumer-fullscreen iframe');
          await full.locator('.pt-hero').getByText('伙伴联合赋能计划').waitFor();
          assert.equal(await full.locator('html').getAttribute('data-wb-profile'), 'portal');
          await full.getByRole('button', { name: '探索岗位学习' }).focus();
          await page.keyboard.press('Escape');
          await page.locator('.consumer-fullscreen').waitFor({ state: 'hidden' });
          assert.equal(await control(page, 'title').inputValue(), '伙伴联合赋能计划');
          await page.getByText('目标画布 390px').waitFor();
          await page.getByRole('button', { name: '整页预览' }).click();
          await page.getByRole('button', { name: '返回工作台' }).click();
          await control(page, 'viewport-width').selectOption('');
          await sweepAssets(page);
          await page.setViewportSize({ width: 540, height: 820 });
          await page.getByRole('button', { name: '展开资产库' }).click();
          await page.locator('.studio-drawer-backdrop').waitFor();
          for (const [packageLabel, , , count] of books) {
            await packageRadio(page, packageLabel).evaluate((radio) => radio.click());
            await checkLibraryLabels(page, count);
          }
          await page.keyboard.press('Escape');
          await page.getByRole('button', { name: '展开检查器' }).click();
          await page.locator('.studio-drawer-backdrop').waitFor();
          await page.getByRole('button', { name: '收起检查器' }).click();
          await workspaces(page).getByRole('button', { name: '基础' }).click();
          await page.getByRole('button', { name: '展开基础规范导航' }).click();
          await foundationCategory(page, /颜色/).click();
          await foundationEntry(page, '--wb-color-brand').click();
          await page.locator('#foundation-inspector').getByRole('heading', { name: '--wb-color-brand', exact: true }).waitFor();
          await page.keyboard.press('Escape');
          await page.locator('#foundation-inspector').waitFor({ state: 'hidden' });
          assert.deepEqual(http, []);
        }
        assert.deepEqual(errors, []);
        assert.deepEqual(external, []);
      } finally {
        if (errors.length) t.diagnostic(errors.join('\n'));
        await context.close();
      }
    });
  }
});
