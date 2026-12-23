import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const TYPES = ['cours', 'demonstration', 'exercice'];
const themes = JSON.parse(await readFile('src/data/themes.json', 'utf8')).map((t) => t.slug);
const fail = (message) => {
  console.error(
    `${message}\nUsage : npm run new -- "Titre" --theme ${themes.join('|')} --type ${TYPES.join('|')}`,
  );
  process.exit(1);
};

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { theme: { type: 'string' }, type: { type: 'string' } },
});
const title = positionals.join(' ').trim();
const slug = title
  .normalize('NFD')
  .replace(/\p{Diacritic}/gu, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
if (!slug) fail('Titre manquant.');
if (!themes.includes(values.theme)) fail(`Thème inconnu : ${values.theme}`);
if (!TYPES.includes(values.type)) fail(`Type inconnu : ${values.type}`);

const body = {
  cours: '<Definition titre="...">\n\nTexte avec une formule $x \\in \\R$.\n\n</Definition>',
  demonstration: '<Theoreme>\n\nÉnoncé.\n\n</Theoreme>\n\n<Preuve>\n\nPreuve.\n\n</Preuve>',
  exercice: '## Énoncé\n\n<Solution>\n\nCorrigé.\n\n</Solution>',
}[values.type];
const today = new Date().toLocaleDateString('sv-SE');
const file = `src/content/articles/${values.theme}/${slug}.mdx`;
if (
  await access(file).then(
    () => true,
    () => false,
  )
)
  fail(`${file} existe déjà.`);

await mkdir(`src/content/articles/${values.theme}`, { recursive: true });
await writeFile(
  file,
  `---
title: ${JSON.stringify(title)}
description: À compléter
type: ${values.type}
tags: []
date: ${today}
draft: true
prerequis: []
---

${body}
`,
  { flag: 'wx' },
);
console.log(`${file} créé en brouillon : passe draft à false pour le publier.`);
