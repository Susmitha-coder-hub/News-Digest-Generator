import { normalizeUrl, deduplicateArticles, Article } from '../src/deduplication';

// ── normalizeUrl ──────────────────────────────────────────────────────────────

describe('normalizeUrl()', () => {
  test('strips https:// protocol', () => {
    expect(normalizeUrl('https://example.com/path')).toBe('example.com/path');
  });

  test('strips http:// protocol', () => {
    expect(normalizeUrl('http://example.com/path')).toBe('example.com/path');
  });

  test('strips www. prefix', () => {
    expect(normalizeUrl('https://www.example.com/path')).toBe('example.com/path');
  });

  test('strips trailing slash', () => {
    expect(normalizeUrl('https://example.com/article/')).toBe('example.com/article');
  });

  test('lowercases the URL', () => {
    expect(normalizeUrl('https://Example.COM/Article')).toBe('example.com/article');
  });

  test('applies all transformations together', () => {
    expect(normalizeUrl('HTTP://WWW.Example.COM/Article/')).toBe('example.com/article');
  });

  test('treats http and https variants as equal', () => {
    const a = normalizeUrl('http://example.com/page');
    const b = normalizeUrl('https://example.com/page');
    expect(a).toBe(b);
  });

  test('treats www and non-www variants as equal', () => {
    const a = normalizeUrl('https://www.example.com/page');
    const b = normalizeUrl('https://example.com/page');
    expect(a).toBe(b);
  });
});

// ── deduplicateArticles ───────────────────────────────────────────────────────

describe('deduplicateArticles()', () => {
  /** Controlled dataset with deliberate duplicate pairs. */
  const articlesWithDuplicates: Article[] = [
    // Original
    { title: 'Article One',        url: 'https://www.example.com/article-one',   source: 'SiteA' },
    // Duplicate of index 0 (http + www)
    { title: 'Article One Mirror', url: 'http://example.com/article-one',        source: 'SiteB' },
    // Unique
    { title: 'Article Two',        url: 'https://example.com/article-two',       source: 'SiteA' },
    // Another unique
    { title: 'Article Three',      url: 'https://other.com/article-three',       source: 'SiteC' },
    // Duplicate of index 2 (trailing slash)
    { title: 'Article Two Again',  url: 'https://example.com/article-two/',      source: 'SiteD' },
  ];

  test('returns a shorter array when duplicates are present', () => {
    const result = deduplicateArticles(articlesWithDuplicates);
    // 5 input → 3 unique (indices 0, 2, 3)
    expect(result.length).toBe(3);
  });

  test('keeps the FIRST occurrence of each duplicate group', () => {
    const result = deduplicateArticles(articlesWithDuplicates);
    expect(result[0].title).toBe('Article One');
    expect(result[1].title).toBe('Article Two');
    expect(result[2].title).toBe('Article Three');
  });

  test('discards articles whose URLs normalise to an already-seen URL', () => {
    const result = deduplicateArticles(articlesWithDuplicates);
    const titles = result.map((a) => a.title);
    expect(titles).not.toContain('Article One Mirror');
    expect(titles).not.toContain('Article Two Again');
  });

  test('returns all articles when none are duplicates', () => {
    const unique: Article[] = [
      { title: 'A', url: 'https://site-a.com/1', source: 'A' },
      { title: 'B', url: 'https://site-b.com/2', source: 'B' },
      { title: 'C', url: 'https://site-c.com/3', source: 'C' },
    ];
    expect(deduplicateArticles(unique).length).toBe(3);
  });

  test('returns an empty array when given an empty array', () => {
    expect(deduplicateArticles([])).toEqual([]);
  });

  test('does not mutate the original input array', () => {
    const input: Article[] = [
      { title: 'A', url: 'https://example.com/a', source: 'X' },
      { title: 'B', url: 'http://www.example.com/a', source: 'Y' },
    ];
    const originalLength = input.length;
    deduplicateArticles(input);
    expect(input.length).toBe(originalLength);
  });

  test('handles http vs https duplicates', () => {
    const articles: Article[] = [
      { title: 'Same story HTTP',  url: 'http://a.com/story',  source: 'A' },
      { title: 'Same story HTTPS', url: 'https://a.com/story', source: 'B' },
    ];
    const result = deduplicateArticles(articles);
    expect(result.length).toBe(1);
    expect(result[0].title).toBe('Same story HTTP');
  });
});
