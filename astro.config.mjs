import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import pagefind from 'astro-pagefind';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import macros from './src/data/macros.json' with { type: 'json' };
import { KATEX_ERROR_COLOR } from './scripts/katex-error-color.mjs';

export default defineConfig({
  site: 'https://azakian.github.io',
  base: '/maths',
  trailingSlash: 'always',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { macros, errorColor: KATEX_ERROR_COLOR }]],
    }),
  },
  integrations: [mdx(), pagefind({ indexConfig: { excludeSelectors: ['.katex'] } })],
});
