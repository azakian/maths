# maths

Math notebook published at <https://azakian.github.io/maths/>. One MDX file = one web page + one PDF.

## Add an article

```sh
npm run new -- "Dérivée de ln(u)" --theme analyse --type demonstration
npm run dev
```

The file is created as a draft in `src/content/articles/<theme>/`. Set `draft: false` and push to `main` to publish.

| To                | Do                                                                              |
| ----------------- | ------------------------------------------------------------------------------- |
| Write a formula   | `$x^2$` inline, `$$` on its own lines for a block                               |
| Add a notation    | `src/data/macros.json`                                                          |
| Add a theme       | `src/data/themes.json`                                                          |
| Frame a statement | `<Definition>`, `<Theoreme>`, `<Preuve>`, `<Exemple>`, `<Solution>`             |
| Plot functions    | `<Graphe fonctions={['x^2']} x={[-3, 3]} y={[-1, 9]} legende="..." />`          |
| Draw geometry     | `<Figure>`, see `src/content/articles/trigonometrie/cercle-trigonometrique.mdx` |
| Add an image      | Put it next to the article, then `![alt](./image.svg)`                          |

Leave a blank line after an opening tag and before a closing one, otherwise the Markdown inside is not rendered.

## Build

```sh
npx playwright install --only-shell chromium # once
npm run build
npm run preview
```

The build fails on an invalid formula or figure, a dead internal link, a missing prerequisite or a missing PDF.

## License

Code: [MIT](LICENSE). Articles: [CC BY 4.0](LICENSE-CONTENT).
