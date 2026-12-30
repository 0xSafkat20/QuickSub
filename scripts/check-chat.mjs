import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import puppeteer from 'puppeteer';

// Integration tests are deliberately offline: no real provider key or paid calls.
process.env.GEMINI_API_KEY = '';
process.env.SUPABASE_URL = '';
process.env.SUPABASE_SERVICE_ROLE_KEY = '';
const require = createRequire(import.meta.url);
const app = require('../server/index.js');
const catalogFixture = require('../server/catalog.json').map(p => p.id === '1' ? { ...p, name: 'Netflix Database Test', startingPrice: 'Starting from ৳777' } : p);
const backend = await new Promise(resolve => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
const testBase = 'http://127.0.0.1:' + backend.address().port;
let browser;
try {
  const real = await fetch(testBase + '/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Netflix Premium' }),
  });
  assert.equal(real.status, 200);
  assert.match((await real.json()).reply, /299/);
  const invalid = await fetch(testBase + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(invalid.status, 400);
  const large = await fetch(testBase + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'x'.repeat(40000) }) });
  assert.equal(large.status, 413);
  const redirect = await fetch(testBase + '/buy?text=' + encodeURIComponent('Help & pricing বাংলা'), { redirect: 'manual' });
  assert.equal(new URL(redirect.headers.get('location'), testBase).searchParams.get('text'), 'Help & pricing বাংলা');
  assert.equal(new URL(redirect.headers.get('location'), testBase).pathname, '/checkout');
  console.log('PASS real HTTP routing, offline fallback, malformed/oversized requests and legacy checkout encoding');

  browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await page.evaluateOnNewDocument(() => localStorage.setItem('quicksub-cookie-consent', 'accepted'));
  const errors = [];
  const requests = [];
  let status = 200;
  page.on('pageerror', error => errors.push(error.message));
  await page.setRequestInterception(true);
  page.on('request', async request => {
    if (new URL(request.url()).pathname === '/api/products') {
      await request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ products: catalogFixture, source: 'supabase', stale: false }) });
    } else if (new URL(request.url()).pathname === '/api/chat') {
      requests.push(JSON.parse(request.postData()));
      await new Promise(resolve => setTimeout(resolve, 150));
      await request.respond({ status, contentType: 'application/json', body: JSON.stringify(status === 200 ? {
        reply: requests.length === 1 ? 'What is your budget and main study goal?' : 'আপনার জন্য ChatGPT বিবেচনা করতে পারেন। শুরু ৳499; প্যাকেজ সাপোর্ট নিশ্চিত করবে।',
        sessionId: '11111111-1111-4111-8111-111111111111',
        ...(requests.length > 1 ? { url: '/buy?text=ChatGPT' } : {}),
      } : { error: 'Unavailable' }) });
    } else if (request.url().startsWith(testBase + '/') || request.url().startsWith('data:')) await request.continue();
    else await request.abort('blockedbyclient');
  });
  await page.goto(testBase + '/', { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForSelector('[aria-label="Open chat"]');
  await page.waitForFunction(() => document.querySelector('#product-1')?.textContent.includes('Netflix Database Test') && document.querySelector('#product-1')?.textContent.includes('777'));
  await page.click('[aria-label="Open chat"]');
  assert.equal(await page.$$eval('[data-quick-reply]', buttons => buttons.length), 3);
  assert.equal(await page.$eval('[data-quick-reply]', button => button.textContent.trim()), 'Contact on WhatsApp');
  assert.equal(await page.$eval('[aria-label="Support chat suggestions"] button[aria-expanded]', button => button.textContent.trim()), 'Show more');
  await page.click('[aria-label="Support chat suggestions"] button[aria-expanded]');
  await page.waitForFunction(() =>
    document.querySelectorAll('[data-quick-reply]').length === 7 &&
    document.querySelector('[aria-label="Support chat suggestions"] button[aria-expanded]')?.getAttribute('aria-expanded') === 'true'
  );
  assert.equal(await page.$eval('[aria-label="Support chat suggestions"] button[aria-expanded]', button => button.textContent.trim()), 'Show less');
  await page.click('[aria-label="Support chat suggestions"] button[aria-expanded]');
  await page.waitForFunction(() =>
    document.querySelectorAll('[data-quick-reply]').length === 3 &&
    document.querySelector('[aria-label="Support chat suggestions"] button[aria-expanded]')?.getAttribute('aria-expanded') === 'false'
  );
  await page.type('[aria-label="Message QuickSub support"]', 'I need study help');
  await page.locator('[aria-label="Send message"]').click();
  try { try { await page.waitForFunction(() => document.querySelector('[role="log"]').textContent.includes('main study goal')); } catch (error) { console.error('CHAT DEBUG requests=' + JSON.stringify(requests)); console.error('CHAT DEBUG state=' + await page.evaluate(() => JSON.stringify({ log: document.querySelector('[role="log"]')?.textContent, input: document.querySelector('[aria-label="Message QuickSub support"]')?.value, sendDisabled: document.querySelector('[aria-label="Send message"]')?.disabled }))); console.error('CHAT DEBUG errors=' + JSON.stringify(errors)); throw error; } } catch(error) { console.log('Chat state:',await page.evaluate(()=>({log:document.querySelector('[role="log"]')?.textContent,input:document.querySelector('[aria-label="Message QuickSub support"]')?.value,open:!!document.querySelector('[aria-label="Close chat"]')})),requests,errors);throw error; }
  await page.type('[aria-label="Message QuickSub support"]', 'My budget is 500');
  await page.locator('[aria-label="Send message"]').click();
  await page.waitForSelector('[role="log"] a[href="/checkout?text=ChatGPT"]');
  assert.equal(requests[1].sessionId, '11111111-1111-4111-8111-111111111111');
  assert.equal(requests[0].message, 'I need study help');
  assert.equal('messages' in requests[1], false);
  status = 429;
  await page.type('[aria-label="Message QuickSub support"]', 'More help');
  await page.locator('[aria-label="Send message"]').click();
  await page.waitForFunction(() => document.querySelector('[role="log"]').textContent.includes('wait a minute'));
  status = 503;
  await page.type('[aria-label="Message QuickSub support"]', 'Try again');
  await page.locator('[aria-label="Send message"]').click();
  await page.waitForFunction(() => document.querySelector('[role="log"]').textContent.includes('temporarily unavailable'));
  assert.equal(await page.$$eval('#products article', cards => cards.length), 21);
  assert.deepEqual(errors, []);
  console.log('PASS existing chat UI: multi-turn replies, Bangla, safe handoff, rate limits, outage recovery and intact catalog');
} finally {
  await browser?.close();
  await new Promise(resolve => backend.close(resolve));
}
