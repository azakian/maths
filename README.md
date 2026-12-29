<p align="center">
  <img src="docs/cercle-trigonometrique.svg" width="480" alt="Cercle trigonométrique gradué en radians : le point M, associé à l'angle θ, a pour abscisse cos θ et pour ordonnée sin θ." />
</p>

# Maths de Zak

publié sur <https://azakian.github.io/maths/>. Format web & pdf

## L'existant

Le site est statique, construit avec [Astro](https://astro.build). KaTeX compose les formules, JSXGraph trace les figures et Pagefind fournit la recherche.

| Emplacement                      | Rôle                                                                               |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| `src/content/articles/<theme>/`  | Les articles, seule source du contenu                                              |
| `src/content.config.ts`          | Les champs autorisés en tête d'article                                             |
| `src/data/`                      | Les thèmes (`themes.json`) et les notations LaTeX (`macros.json`)                  |
| `src/components/`                | Les encadrés, graphes et figures utilisables dans un article                       |
| `src/pages/`                     | Les pages : accueil, thème, article, tag et journal chronologique                  |
| `scripts/`                       | La création d'un article, la génération des PDF et les contrôles du site construit |
| `.github/workflows/deploy.yml`   | La construction et le déploiement                                                  |
| `.github/workflows/renovate.yml` | La mise à jour des dépendances, réglée par `renovate.json`                         |

## Écrire un article

```sh
npm ci # une seule fois
npm run new -- "Dérivée de ln(u)" --theme analyse --type demonstration
npm run dev
```

L'article est créé en brouillon dans `src/content/articles/<theme>/`. Un brouillon n'est visible qu'avec `npm run dev`. Pour le publier, passer `draft` à `false` et pousser sur `main`.

| Champ       | Valeur                                                            |
| ----------- | ----------------------------------------------------------------- |
| `title`     | Titre de l'article                                                |
| `type`      | `cours`, `demonstration` ou `exercice`                            |
| `date`      | Date au format `AAAA-MM-JJ`, qui ordonne le journal               |
| `tags`      | Liste de mots-clés, une page par tag                              |
| `prerequis` | Articles à lire avant, par exemple `[analyse/nombre-derive]`      |
| `draft`     | `true` pour un brouillon ; sans ce champ, l'article est publiable |

| Pour                 | Faire                                                                            |
| -------------------- | -------------------------------------------------------------------------------- |
| Écrire une formule   | `$x^2$` dans le texte, `$$` seuls sur leur ligne pour un bloc                    |
| Ajouter une notation | `src/data/macros.json`                                                           |
| Ajouter un thème     | `src/data/themes.json`                                                           |
| Encadrer un énoncé   | `<Definition>`, `<Theoreme>`, `<Preuve>`, `<Exemple>`, `<Solution>`              |
| Tracer des fonctions | `<Graphe fonctions={['x^2']} x={[-3, 3]} y={[-1, 9]} legende="..." />`           |
| Tracer une figure    | `<Figure>`, voir `src/content/articles/trigonometrie/cercle-trigonometrique.mdx` |
| Ajouter une image    | La poser à côté de l'article, puis `![description](./image.svg)`                 |

Laisser une ligne vide après une balise ouvrante et avant une balise fermante, sinon le Markdown qu'elles entourent n'est pas mis en forme.

## De l'article au PDF

`npm run build` enchaîne ces étapes et s'arrête à la première qui échoue :

```mermaid
flowchart TD
  mdx["Article MDX<br/>src/content/articles/"] --> check["astro sync puis tsc<br/>vérifie les types et les champs"]
  check --> build["astro build<br/>génère les pages et l'index de recherche"]
  build --> html["Page web<br/>dist/theme/article/index.html"]
  html --> print["scripts/pdf.mjs<br/>imprime chaque page avec Chromium"]
  print --> pdf["PDF A4<br/>dist/pdf/theme/article.pdf"]
  html --> controle["scripts/check-dist.mjs<br/>contrôle formules, liens et PDF"]
  pdf --> controle
```

- Le PDF est l'impression de la page web. Il ne se modifie pas : corriger l'article MDX, puis relancer la construction.
- Avant l'impression, le script déplie les `<Solution>` et attend que toutes les figures soient tracées. Une figure à manipuler sur le site est figée dans le PDF.
- `npm run dev` ne génère pas de PDF.
- `dist/` n'est pas versionné : la CI reconstruit tous les PDF à chaque déploiement.

## Déploiement

```mermaid
flowchart TD
  pr["Pull request"] --> ci
  main["Push sur main"] --> ci
  manuel["Lancement manuel"] --> ci
  ci["npm ci<br/>installation de Chromium"] --> format["prettier --check"]
  format --> build["npm run build<br/>pages, PDF et contrôles"]
  build --> branche{"Branche main ?"}
  branche -- oui --> pages["GitHub Pages<br/>site et PDF en ligne"]
  branche -- non --> fin["Rien n'est publié"]
```

| Ce qui bloque la publication                                | Détecté par              |
| ----------------------------------------------------------- | ------------------------ |
| Fichier mal formaté (hors `.mdx`)                           | `prettier --check`       |
| Erreur de type, champ inconnu ou invalide en tête d'article | `astro sync` puis `tsc`  |
| Thème non déclaré, prérequis introuvable ou en brouillon    | `astro build`            |
| Figure ou fonction impossible à tracer                      | `scripts/pdf.mjs`        |
| Formule LaTeX invalide, lien interne mort ou PDF manquant   | `scripts/check-dist.mjs` |

## Mises à jour des dépendances

[Renovate](https://docs.renovatebot.com) passe toutes les six heures et ouvre une pull request par mise à jour.

| Mise à jour                                              | Merge                                            |
| -------------------------------------------------------- | ------------------------------------------------ |
| Correctif, ou mineure d'un paquet en version 1.0 ou plus | Automatique, au passage qui suit un build réussi |
| Majeure, ou mineure d'un paquet en version `0.x`         | À la main                                        |

Le secret `RENOVATE_TOKEN` contient un token GitHub _fine-grained_ limité à ce dépôt. Quand il expire, le workflow Renovate échoue : en créer un nouveau avec Contents, Pull requests, Workflows, Commit statuses et Issues en écriture, et Dependabot alerts en lecture.

## Construire en local

```sh
npx playwright install --only-shell chromium # une seule fois
npm run build
npm run preview
```

Avant de pousser, `npm run format` évite un échec de la CI sur la mise en forme.

## Licences

Code : [MIT](LICENSE). Articles : [CC BY 4.0](LICENSE-CONTENT).
