import { test, expect } from '@playwright/test';

test('opens the standalone workspace and switches language within it', async ({ page }) => {
  await page.goto('/');
  const homeMixer = await page.locator('#mixer [data-ready]').boundingBox();
  await page.locator('main').getByRole('link', { name: 'Open mixer' }).click();
  await expect(page).toHaveURL(/\/mixer\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Workspace');
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  const standaloneMixer = await page.locator('#mixer [data-ready]').boundingBox();
  expect(homeMixer).not.toBeNull();
  expect(standaloneMixer?.x).toBeCloseTo(homeMixer!.x);
  expect(standaloneMixer?.width).toBeCloseTo(homeMixer!.width);
  const brand = await page.getByRole('link', { name: 'Color Mixer', exact: true }).boundingBox();
  expect(standaloneMixer?.x).toBeCloseTo(brand!.x);
  await page.getByRole('combobox', { name: 'Language' }).selectOption('/ru/mixer/');
  await expect(page).toHaveURL(/\/ru\/mixer\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
});
import { locales } from '../src/i18n';
import { mixerCopy } from '../src/mixer-i18n';

test('reloads a cached mixer offline and keeps saved recipes', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.reload();
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await expect(page.getByRole('button', { name: 'Recipes 1' })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  await page.getByRole('button', { name: 'Recipes 1' }).click();
  await expect(page.getByLabel('Recipe name')).toHaveValue('Mix 1');
});

test('imports, matches, samples and exports a recipe', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  await page.getByLabel('Import recipe (JSON)').setInputFiles({
    name: 'recipe.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({
      app: 'Chroma', version: 1, mode: 'screen', unit: 'parts', volume: 100,
      colors: [{ hex: '#000000', amount: 1 }, { hex: '#FFFFFF', amount: 1 }],
    })),
  });
  await expect(page.getByLabel('HEX 1')).toHaveValue('#000000');
  await page.getByRole('button', { name: 'Find proportions' }).click();
  await page.getByRole('button', { name: 'Apply recipe' }).click();
  await expect(page.getByRole('tab', { name: 'Design' })).toHaveAttribute('aria-selected', 'true');
  const image = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#12AB34';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL().split(',')[1];
  });
  await page.getByRole('link', { name: 'Color from a photo' }).click();
  await expect(page).toHaveURL(/#photo-tools$/);
  await page.getByLabel('Choose a photo').setInputFiles({
    name: 'swatch.png', mimeType: 'application/octet-stream', buffer: Buffer.from(image, 'base64'),
  });
  const picker = page.getByRole('button', { name: 'Sample color from photo' });
  await expect(picker.locator('img')).toHaveJSProperty('naturalWidth', 300);
  await expect(page.locator('#photo-tools output')).toHaveText('#12AB34');
  await page.getByRole('button', { name: 'Apply color', exact: true }).click();
  await expect(page.getByLabel('HEX 1')).toHaveValue('#12AB34');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download recipe PNG' }).click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toMatch(/^chroma-[0-9A-F]{6}\.png$/i);
  expect(await file.failure()).toBeNull();
});

test('mixes, edits and shares a recipe',async({page,context})=>{
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async (value: string) => sessionStorage.setItem('test-clipboard', value) },
  }));
  await page.goto('/');
  await expect(page).toHaveTitle(/Color Mixer/);
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  const hex=page.getByLabel('HEX 1');
  await hex.fill('#00FF00');
  await hex.press('Enter');
  await expect(hex).toHaveValue('#00FF00');
  await page.getByRole('button',{name:'Share link'}).click();
  await expect(page.getByRole('status')).toContainText('copied');
  const link = await page.evaluate(() => sessionStorage.getItem('test-clipboard'));
  expect(link).toContain('00FF00');
  await page.goto(link!);
  await expect(hex).toHaveValue('#00FF00');
});

test('supports keyboard focus and saved recipes',async({page})=>{
  await page.goto('/');
  const save=page.getByRole('button',{name:'Save recipe'});
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  await save.focus();
  await expect(save).toBeFocused();
  await save.click();
  await expect(page.getByRole('button',{name:/Recipes 1/})).toBeVisible();
  await expect(page.locator('input[value="Mix 1"]')).toBeVisible();
});

test('all language routes render and Arabic is RTL',async({page})=>{
  for (const locale of locales) {
    const response = await page.goto(locale === 'en' ? '/' : `/${locale}/`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    const copy = mixerCopy(locale);
    await expect(page.getByLabel(copy.importRecipe)).toBeVisible();
    await expect(page.getByRole('heading', { name: copy.matchTitle })).toBeVisible();
    await expect(page.getByRole('button', { name: copy.download })).toBeVisible();
  }
});

test('mobile layout does not overflow',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth)).toBe(false);
});
