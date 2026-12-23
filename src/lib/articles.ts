import { getCollection, type CollectionEntry } from 'astro:content';
import themes from '../data/themes.json';

export type Article = CollectionEntry<'articles'>;
export type Type = Article['data']['type'];
export type Theme = (typeof themes)[number];

export { themes };

export const TYPES: Record<Type, { label: string; pluriel: string }> = {
  cours: { label: 'Cours', pluriel: 'Cours' },
  demonstration: { label: 'Démonstration', pluriel: 'Démonstrations' },
  exercice: { label: 'Exercice', pluriel: 'Exercices' },
};

export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
export const articleUrl = (article: Article) => url(`${article.id}/`);
export const pdfUrl = (article: Article) => url(`pdf/${article.id}.pdf`);

export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const tagUrl = (tag: string) => url(`tags/${slugify(tag)}/`);

export function themeOf(article: Article): Theme {
  const [slug, name, ...rest] = article.id.split('/');
  const theme = themes.find((t) => t.slug === slug);
  if (!theme || !name || rest.length) {
    throw new Error(
      `${article.id}: un article se range dans src/content/articles/<theme>/, avec un thème déclaré dans src/data/themes.json`,
    );
  }
  return theme;
}

/** Published articles, newest first. Drafts only show up in dev. */
export async function getArticles(): Promise<Article[]> {
  const articles = await getCollection('articles', ({ data }) => import.meta.env.DEV || !data.draft);
  const ids = new Set(articles.map((a) => a.id));
  for (const article of articles) {
    themeOf(article);
    const missing = article.data.prerequis.filter((id) => !ids.has(id));
    if (missing.length) {
      throw new Error(`${article.id}: prérequis introuvable ou en brouillon : ${missing.join(', ')}`);
    }
  }
  return articles.sort(
    (a, b) => +b.data.date - +a.data.date || a.data.title.localeCompare(b.data.title, 'fr'),
  );
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatMonth = (date: Date) =>
  date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
