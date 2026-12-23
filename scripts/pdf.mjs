import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { preview } from 'astro';
import { chromium } from 'playwright';
import { builtArticles } from './articles-dist.mjs';

const SITE = 'https://azakian.github.io/maths/';
const CONCURRENCY = 4;
const ids = await builtArticles();
const queue = [...ids];
const errors = [];

const server = await preview({ root: '.', logLevel: 'error', server: { port: 4399 } });
const browser = await chromium.launch();

async function print(id) {
  const page = await browser.newPage({ viewport: { width: 800, height: 1100 }, colorScheme: 'light' });
  try {
    page.on('pageerror', (error) => errors.push(`${id}: ${error.message}`));
    const response = await page.goto(`http://localhost:${server.port}/maths/${id}/`);
    if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => {
      document.querySelectorAll('details').forEach((details) => (details.open = true));
      return document.fonts.ready;
    });
    await page.waitForFunction(
      () => [...document.querySelectorAll('[data-planche]')].every((div) => div.dataset.etat),
      undefined,
      { timeout: 10_000 },
    );
    const invalid = await page.locator('[data-etat="erreur"]').allTextContents();
    if (invalid.length) throw new Error(invalid.join(' ; '));

    const path = `dist/pdf/${id}.pdf`;
    await mkdir(dirname(path), { recursive: true });
    await page.pdf({
      path,
      format: 'A4',
      printBackground: true,
      tagged: true,
      outline: true,
      margin: { top: '18mm', bottom: '20mm', left: '18mm', right: '18mm' },
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;padding:0 18mm;display:flex;justify-content:space-between;font:8px serif;color:#6b7280"><span><span class="title"></span><br>${SITE}${id}/</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    });
  } catch (error) {
    errors.push(`${id}: ${error.message}`);
  } finally {
    await page.close();
  }
}

try {
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) await print(queue.shift());
    }),
  );
} finally {
  await browser.close();
  await server.stop();
}

if (errors.length) {
  console.error(`PDF en échec :\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`${ids.length} PDF générés dans dist/pdf`);
