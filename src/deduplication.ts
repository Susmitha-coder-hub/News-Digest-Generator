/**
 * Represents a single news article returned by the API.
 */
export interface Article {
  title: string;
  url: string;
  source: string;
}

/**
 * Normalizes a URL to a canonical form for deduplication comparison.
 *
 * Steps:
 *  1. Lowercase the entire string
 *  2. Strip protocol (http:// or https://)
 *  3. Strip leading "www."
 *  4. Remove trailing slashes
 *
 * @example
 *   normalizeUrl('https://www.Example.com/article/') => 'example.com/article'
 */
export function normalizeUrl(url: string): string {
  return url
    .toLowerCase()
    .replace(/^https?:\/\//, '')   // remove protocol
    .replace(/^www\./, '')          // remove www.
    .replace(/\/+$/, '');           // remove trailing slash(es)
}

/**
 * Removes duplicate articles from a mixed array.
 *
 * Two articles are considered duplicates when their URLs normalise
 * to the same canonical string (protocol- and www-agnostic).
 *
 * The first occurrence of each unique URL is kept; subsequent
 * duplicates are discarded.
 *
 * @param articles - Flat array of articles (may contain duplicates).
 * @returns        A new array containing only the first occurrence
 *                 of each unique article.
 */
export function deduplicateArticles(articles: Article[]): Article[] {
  const seen = new Set<string>();
  const unique: Article[] = [];

  for (const article of articles) {
    const normalized = normalizeUrl(article.url);

    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push(article);
    }
  }

  return unique;
}
