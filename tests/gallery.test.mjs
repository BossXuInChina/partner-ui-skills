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

const root = resolve(import.meta.dirname, '..');
const outDir = resolve(root, 'shared/gallery');
const books = [
  ['工作台', '0.6.0', 'wb-button', 77, 'W'],
  ['AI', '0.4.0', 'ai-summary-card', 22, 'A'],
  ['官网', '0.3.0', 'portal-hero', 15, 'P'],
];
const frameOf = (page) => page.frameLocator('#preview-view-panel .viewport-frame iframe');
const control = (page, name) => page.locator('#asset-inspector #control-' + name);
const packageRadio = (page, name) => page.getByRole('radiogroup', { name: '切换消费包' })
  .getByRole('radio', { name, exact: true });
const workspaces = (page) => page.getByRole('navigation', { name: '设计工作区' });
const foundationCategory = (page, name) => page.getByRole('navigation', { name: '基础规范分类' })
  .getByRole('button', { name });
const foundationEntry = (page, key) => page.locator(`.foundation-canvas [data-foundation-entry="${key}"]`);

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

async function checkFoundation(page, address, http) {
  const inspector = page.locator('#foundation-inspector');
  const source = inspector.locator('.source-card code');
  const theme = page.locator('.rail-tools').getByRole('button', { name: /切换到深色主题/ });
  await workspaces(page).getByRole('button', { name: '基础' }).click();
  await checkPackageRail(page, '工作台', '0.6.0', 'W');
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
  await checkPackageRail(page, '官网', '0.3.0', 'P');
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
  assert.equal(await icons.count(), 4);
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
  assert.equal(grid[1], '240px');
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
    ['自适应', '1280px', '1024px', '768px', '390px', '320px']);
  assert.equal(await page.locator('.rail-tools [data-value-profile-toggle]').count(), 1);
  const category = page.locator('#asset-library .category-row').filter({ hasText: '区块' });
  await category.click();
  assert.equal(await page.locator('[data-asset-id=wb-button]').count(), 0);
  await page.locator('#asset-library .category-row').filter({ hasText: '全部' }).click();
  const group = page.locator('[data-asset-group=basic] .asset-group-toggle');
  await group.click();
  assert.equal(await page.locator('[data-asset-id=wb-button]').isVisible(), false);
  await group.click();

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
  await selectAsset(page, 'wb-drawer');
  const viewport = page.locator('.viewport-frame.page-preview-frame');
  await viewport.waitFor();
  assert.equal(await page.locator('.page-preview-intro h1').textContent(), '抽屉');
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

async function checkAi(page) {
  const frame = frameOf(page);
  await switchPackage(page, ...books[1]);
  assert.match(await control(page, 'text').inputValue(), /未来 30 天内有 3 份伙伴协议待续签/);
  await control(page, 'text').fill('当前有 5 份核心协议等待续签。');
  await frame.locator('.ai-summary-card').getByText('当前有 5 份核心协议等待续签。').waitFor();
  await page.getByRole('button', { name: '激励申报摘要' }).click();
  await frame.locator('.ai-summary-card').getByText(/华东区有 12 笔渠道激励/).waitFor();
  await selectAsset(page, 'workspace-smart-card');
  await control(page, 'title').fill('本周伙伴重点关注');
  await frame.locator('.workspace-smart-card').getByText('本周伙伴重点关注').waitFor();
  await selectAsset(page, 'intent-clarification');
  await frame.locator('.intent-clarification').getByRole('button').first().waitFor();
  await control(page, 'options').fill(JSON.stringify([{ id: 'new', label: '查看二期协议' }]));
  const intent = frame.locator('.intent-clarification').getByRole('button', { name: '查看二期协议' });
  await intent.waitFor();
  await control(page, 'disabled').check();
  await frame.locator('.intent-clarification [aria-disabled=true][tabindex="-1"]').waitFor();
  assert.equal(await intent.isDisabled(), true);
  await selectAsset(page, 'business-table');
  await frame.locator('.business-table').getByText('华东智联科技').waitFor();
  await selectAsset(page, 'ui-dialog');
  await frame.getByRole('button', { name: '更新续签负责人' }).click();
  await frame.getByRole('dialog').waitFor();
  await page.locator('#control-modelValue:checked').waitFor();
  await control(page, 'modelValue').uncheck();
  await frame.getByRole('dialog').waitFor({ state: 'hidden' });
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
  await control(page, 'title').fill('伙伴联合赋能计划');
  await page.locator('.rail-tools').getByRole('button', { name: '切换到深色主题' }).click();
  await frame.locator('[data-wb-theme=dark]').waitFor();
  await frame.locator('.pt-hero').getByText('伙伴联合赋能计划').waitFor();
}

async function sweepAssets(page) {
  const frame = frameOf(page);
  let checked = 0;
  for (const [label, version, id, count] of books) {
    await packageRadio(page, label).click();
    const ids = await page.locator('.asset-row').evaluateAll((rows) => rows.map((row) => row.dataset.assetId));
    assert.equal(ids.length, count);
    for (const assetId of ids) {
      const stage = await selectAsset(page, assetId);
      assert.ok(await stage.locator(':scope > :not(.preview-intro)').count(), `empty ${assetId}`);
      await stage.locator('[data-icon-loading=true]').first().waitFor({ state: 'hidden' });
      const images = await frame.locator('img').evaluateAll((elements) => elements.map((img) => img.getAttribute('src')));
      assert.ok(images.every((src) => src && !/^(https?:)?\/\//.test(src)), `network image in ${assetId}`);
      checked += 1;
    }
    assert.deepEqual(await page.locator('.asset-state-tag').first().getAttribute('data-published-version'), version);
    assert.ok(await page.locator(`[data-asset-id="${id}"]`).count());
  }
  assert.equal(checked, 114);
}

test('locked Consumer Studio builds an HTTP renderer and one self-contained offline entry', async (t) => {
  const { lock, packages } = loadPinnedPackages(root);
  await assert.rejects(buildGallery({ root, lock: { ...lock, buildDate: '2000-01-01' }, packages, outDir }),
    /GALLERY_LOCK_IDENTITY_MISMATCH/);
  const { entries, previews, initialBytes, dynamicBytes, totalBytes, runtime, foundation } =
    JSON.parse(readFileSync(resolve(outDir, 'metrics.json'), 'utf8'));
  assert.equal(entries, 114);
  assert.equal(previews, entries);
  assert.equal(initialBytes + dynamicBytes, totalBytes);
  assert.deepEqual(runtime, { version: '3.5.42', vueCopies: 1, coreCopies: 1, domCopies: 1 });
  assert.deepEqual(foundation['@workbench/ui-vue3'], { tokens: 169, icons: 1205 });
  assert.deepEqual(foundation['huawei-partner-ai-ui'], { tokens: 434, icons: 40 });
  assert.deepEqual(foundation['huawei-partner-portal-ui'], { tokens: 101, icons: 4 });
  const file = resolve(outDir, 'studio-standalone.html');
  const standalone = readFileSync(file, 'utf8');
  assert.equal([...standalone.matchAll(/"H4sI[A-Za-z0-9+/=]+"/g)].length, 2);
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
        assert.equal(await workspaces(page).getByRole('button', { name: '资产' }).getAttribute('aria-current'), 'page');
        await checkFoundation(page, address, mode === 'HTTP');
        await switchPackage(page, ...books[0]);
        await checkControls(page);
        await checkDrawer(page);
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
          await popup.close();
          await control(page, 'viewport-width').selectOption('');
          await sweepAssets(page);
        } else {
          await page.getByRole('button', { name: '整页预览' }).click();
          const full = page.frameLocator('.consumer-fullscreen iframe');
          await full.locator('.pt-hero').getByText('伙伴联合赋能计划').waitFor();
          assert.equal(await full.locator('html').getAttribute('data-wb-profile'), 'portal');
          await full.getByRole('link', { name: '探索岗位学习' }).focus();
          await page.keyboard.press('Escape');
          await page.locator('.consumer-fullscreen').waitFor({ state: 'hidden' });
          assert.equal(await control(page, 'title').inputValue(), '伙伴联合赋能计划');
          await page.getByText('目标画布 390px').waitFor();
          await page.getByRole('button', { name: '整页预览' }).click();
          await page.getByRole('button', { name: '返回工作台' }).click();
          await page.setViewportSize({ width: 540, height: 820 });
          await page.getByRole('button', { name: '展开资产库' }).click();
          await page.locator('.studio-drawer-backdrop').waitFor();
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
