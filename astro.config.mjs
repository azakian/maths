import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import pagefind from 'astro-pagefind';
import { defineConfig } from 'astro/config';
import macros from './src/data/macros.json' with { type: 'json' };
import { KATEX_ERROR_COLOR } from './scripts/katex-error-color.mjs';
import { satteriKatex } from './scripts/satteri-katex.mjs';

export default defineConfig({
  site: 'https://azakian.github.io',
  base: '/maths',
  trailingSlash: 'always',
  markdown: {
    processor: satteri({
      features: { math: true },
      hastPlugins: [satteriKatex({ macros, errorColor: KATEX_ERROR_COLOR })],
    }),
  },
  integrations: [mdx(), pagefind({ indexConfig: { excludeSelectors: ['.katex'] } })],
});
