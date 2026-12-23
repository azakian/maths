import { glob, readFile } from 'node:fs/promises';

/** Ids (<theme>/<slug>) of the article pages present in dist. */
export async function builtArticles() {
  const ids = [];
  for await (const file of glob('dist/*/*/index.html')) {
    if ((await readFile(file, 'utf8')).includes('data-pagefind-body')) {
      ids.push(file.replaceAll('\\', '/').replace(/^dist\/|\/index\.html$/g, ''));
    }
  }
  return ids.sort();
}
