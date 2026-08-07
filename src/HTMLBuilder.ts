import { Article } from './deduplication';

/**
 * HTMLBuilder — Builder pattern.
 *
 * Assembles a well-formed HTML document incrementally.
 * Each method appends a logical section to the internal buffer and
 * returns `this` to support optional method chaining.
 *
 * Usage:
 * ```ts
 * const html = new HTMLBuilder()
 *   .addHeader('Daily News Digest')
 *   .addSection('Technology', techArticles)
 *   .addSection('Sports', sportsArticles)
 *   .addFooter()
 *   .build();
 * ```
 */
export class HTMLBuilder {
  private parts: string[];

  constructor() {
    this.parts = [];
    // Open the document
    this.parts.push(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Daily News Digest</title>
  <style>
    /* ── Reset & Base ───────────────────────────────────────── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: #0f0f1a;
      color: #e2e8f0;
      min-height: 100vh;
      padding: 2rem 1rem 4rem;
    }

    /* ── Layout ─────────────────────────────────────────────── */
    .container {
      max-width: 860px;
      margin: 0 auto;
    }

    /* ── Header ─────────────────────────────────────────────── */
    header {
      text-align: center;
      padding: 3rem 1rem 2rem;
      background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%);
      border-radius: 1.5rem;
      margin-bottom: 2.5rem;
      border: 1px solid rgba(99,102,241,0.3);
      box-shadow: 0 0 40px rgba(99,102,241,0.15);
    }

    h1 {
      font-size: 2.4rem;
      font-weight: 800;
      background: linear-gradient(90deg, #818cf8, #c084fc, #38bdf8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: -0.5px;
      margin-bottom: 0.5rem;
    }

    .subtitle {
      color: #64748b;
      font-size: 0.95rem;
    }

    /* ── Category Sections ───────────────────────────────────── */
    .category-section {
      background: #13131f;
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 1.2rem;
      padding: 1.5rem 2rem;
      margin-bottom: 1.75rem;
      transition: border-color 0.2s;
    }

    .category-section:hover {
      border-color: rgba(99,102,241,0.35);
    }

    h2 {
      font-size: 1.1rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #818cf8;
      margin-bottom: 1rem;
      padding-bottom: 0.6rem;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }

    ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    li {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
    }

    li::before {
      content: '▸';
      color: #6366f1;
      flex-shrink: 0;
      margin-top: 2px;
    }

    a {
      color: #cbd5e1;
      text-decoration: none;
      font-size: 0.95rem;
      line-height: 1.5;
      transition: color 0.15s;
    }

    a:hover {
      color: #a5b4fc;
      text-decoration: underline;
    }

    .source-badge {
      font-size: 0.72rem;
      color: #475569;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 999px;
      padding: 1px 8px;
      margin-left: 6px;
      white-space: nowrap;
      vertical-align: middle;
    }

    /* ── Footer ─────────────────────────────────────────────── */
    footer {
      text-align: center;
      color: #334155;
      font-size: 0.82rem;
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255,255,255,0.05);
    }

    footer span { color: #475569; }
  </style>
</head>
<body>
<div class="container">`);
  }

  /**
   * Adds the main `<h1>` heading inside a styled header block.
   *
   * @param title - The digest title shown at the top of the page.
   * @returns `this` for optional method chaining.
   */
  addHeader(title: string): this {
    const now = new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
    this.parts.push(`
  <header>
    <h1>${this.escapeHtml(title)}</h1>
    <p class="subtitle">Generated on ${now}</p>
  </header>`);
    return this;
  }

  /**
   * Adds a category section containing an `<h2>` and a `<ul>` of article links.
   *
   * @param category - The category label used for the `<h2>` heading.
   * @param articles - Array of articles to render as list items.
   * @returns `this` for optional method chaining.
   */
  addSection(category: string, articles: Article[]): this {
    if (articles.length === 0) {
      this.parts.push(`
  <section class="category-section">
    <h2>${this.escapeHtml(category)}</h2>
    <ul><li>No articles found for this category.</li></ul>
  </section>`);
      return this;
    }

    const items = articles
      .map(
        (a) =>
          `    <li><a href="${this.escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(a.title)}</a><span class="source-badge">${this.escapeHtml(a.source)}</span></li>`
      )
      .join('\n');

    this.parts.push(`
  <section class="category-section">
    <h2>${this.escapeHtml(category)}</h2>
    <ul>
${items}
    </ul>
  </section>`);
    return this;
  }

  /**
   * Adds a `<footer>` and closes the document.
   *
   * @returns `this` for optional method chaining.
   */
  addFooter(): this {
    const year = new Date().getFullYear();
    this.parts.push(`
  <footer>
    <p>Automated News Digest &mdash; <span>Generated by News Digest Generator &copy; ${year}</span></p>
  </footer>`);
    // Close container, body, html
    this.parts.push(`
</div>
</body>
</html>`);
    return this;
  }

  /**
   * Concatenates all internal parts and returns the final HTML string.
   *
   * @returns The complete HTML document as a single string.
   */
  build(): string {
    return this.parts.join('\n');
  }

  /**
   * Escapes characters that have special meaning in HTML to prevent XSS.
   */
  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
