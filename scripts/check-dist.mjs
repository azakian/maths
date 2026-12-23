import { glob, readFile, stat } from 'node:fs/promises';
import { builtArticles } from './articles-dist.mjs';
import { KATEX_ERROR_COLOR } from './katex-error-color.mjs';

const BASE = '/maths/';
const SITE = 'https://azakian.github.io';
const errors = [];
const isFile = (path) =>
  stat(path).then(
    (s) => s.isFile(),
    () => false,
  );

for await (const file of glob('dist/**/*.html')) {
  const page = file.replaceAll('\\', '/').replace(/^dist\//, '');
  const html = await readFile(file, 'utf8');

  if (html.includes('katex-error') || html.includes(KATEX_ERROR_COLOR)) {
    errors.push(`${page}: formule LaTeX invalide`);
  }

  for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const target = new URL(raw.replaceAll('&amp;', '&'), `${SITE}${BASE}${page}`);
    if (target.origin !== SITE) continue;
    const path = decodeURIComponent(target.pathname);
    const local = `dist/${path.slice(BASE.length)}${path.endsWith('/') ? 'index.html' : ''}`;
    if (!path.startsWith(BASE) || !(await isFile(local))) errors.push(`${page}: lien mort ${raw}`);
  }
}

const ids = await builtArticles();
if (!ids.length) errors.push('aucun article dans dist');
for (const id of ids) {
  if (!(await isFile(`dist/pdf/${id}.pdf`))) errors.push(`${id}: PDF manquant`);
}

if (errors.length) {
  console.error(`Contrôles en échec :\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`${ids.length} articles contrôlés : formules, liens et PDF valides`);
