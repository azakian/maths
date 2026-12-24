import katex from 'katex';
import { defineHastPlugin, htmlToHast } from 'satteri';

// `$$` blocks and ```math fences.
const DISPLAY_CLASSES = ['math-display', 'language-math'];

const hasClass = (node, name) => [node?.properties?.className].flat().includes(name);
const textOf = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join(''));

/** Renders the formulas parsed by Sätteri (`features.math`). Invalid ones are caught by check-dist. */
export function satteriKatex(options) {
  // Real nodes, because MDX refuses raw HTML ones.
  const render = (node, displayMode) => {
    const html = katex.renderToString(textOf(node), { ...options, displayMode, throwOnError: false });
    return htmlToHast(html, { fragment: true }).children[0];
  };

  return defineHastPlugin({
    name: 'satteri-katex',
    element: [
      {
        filter: ['pre'],
        visit: (node) =>
          DISPLAY_CLASSES.some((name) => hasClass(node.children[0], name)) ? render(node, true) : undefined,
      },
      {
        filter: ['code'],
        visit: (node) => (hasClass(node, 'math-inline') ? render(node, false) : undefined),
      },
    ],
  });
}
