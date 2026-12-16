import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('publishing case study is readable and responsive on desktop and mobile', async ({ page }) => {
  await mkdir('reports/qualification', { recursive: true });
  const errors = [];
  const failedResponses = [];
  const externalRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`); });
  page.on('request', request => { if (new URL(request.url()).origin !== 'http://127.0.0.1:4373') externalRequests.push(request.url()); });

  const response = await page.goto('/archigen/', { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('ArchiGen — Elito Pavi');
  await expect(page.getByRole('heading', { name: 'ArchiGen' })).toBeVisible();
  await expect(page.locator('.gallery img')).toHaveCount(2);
  const images = await page.locator('.gallery img').evaluateAll(items => items.map(item => ({ src: item.getAttribute('src'), width: item.naturalWidth, height: item.naturalHeight, alt: item.alt })));
  expect(images.every(item => item.width > 0 && item.height > 0 && item.alt.length > 0), JSON.stringify(images)).toBe(true);

  const contrast = await page.locator('body').evaluate(() => {
    const rgb = value => value.match(/[\d.]+/g).slice(0, 3).map(Number);
    const luminance = values => values.map(v => { const x=v/255; return x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4; }).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0);
    const ratio = (a,b) => { const x=luminance(rgb(a)),y=luminance(rgb(b));return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
    const background = getComputedStyle(document.body).backgroundColor;
    return ['header a','.eyebrow','.intro','.sequence p','.caution p','.flag','footer a'].map(selector=>{const el=document.querySelector(selector);return {selector,ratio:ratio(getComputedStyle(el).color,background)};});
  });
  expect(contrast.every(item => item.ratio >= 4.5), JSON.stringify(contrast)).toBe(true);
  let width = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
  expect(width.document).toBeLessThanOrEqual(width.viewport);
  await page.screenshot({ path: 'reports/qualification/archigen-desktop-1920x1080.png' });
  await page.screenshot({ path: 'reports/qualification/archigen-desktop-full.png', fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  width = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
  expect(width.document).toBeLessThanOrEqual(width.viewport);
  await page.screenshot({ path: 'reports/qualification/archigen-mobile-390x844.png' });
  await page.screenshot({ path: 'reports/qualification/archigen-mobile-full.png', fullPage: true });
  await page.keyboard.press('Tab');
  await expect(page.locator('header a')).toBeFocused();
  expect(failedResponses).toEqual([]);
  expect(externalRequests).toEqual([]);
  expect(errors).toEqual([]);
});
