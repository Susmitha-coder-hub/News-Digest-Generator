import { HTMLBuilder } from '../src/HTMLBuilder';
import { Article } from '../src/deduplication';

// ── Sample data ───────────────────────────────────────────────────────────────

const techArticles: Article[] = [
  { title: 'AI Breakthrough Announced', url: 'https://tech.example.com/ai', source: 'TechNews' },
  { title: 'New Chip Released',         url: 'https://tech.example.com/chip', source: 'ChipReport' },
];

const sportsArticles: Article[] = [
  { title: 'Team Wins Championship',    url: 'https://sports.example.com/win', source: 'SportsHub' },
];

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('HTMLBuilder — Builder Pattern', () => {
  test('build() returns a string', () => {
    const html = new HTMLBuilder().build();
    expect(typeof html).toBe('string');
  });

  test('addHeader() produces a single <h1> tag with the given title', () => {
    const html = new HTMLBuilder()
      .addHeader('Daily News Digest')
      .build();

    expect(html).toContain('<h1>');
    expect(html).toContain('Daily News Digest');
    // Ensure exactly one <h1>
    const matches = html.match(/<h1/g);
    expect(matches).not.toBeNull();
    expect(matches!.length).toBe(1);
  });

  test('addSection() produces an <h2> tag with the category name', () => {
    const html = new HTMLBuilder()
      .addSection('Technology', techArticles)
      .build();

    expect(html).toContain('<h2>');
    expect(html).toContain('Technology');
  });

  test('addSection() produces a <ul> containing <li> elements', () => {
    const html = new HTMLBuilder()
      .addSection('Technology', techArticles)
      .build();

    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
    // Two articles → two <li> tags
    const liMatches = html.match(/<li>/g);
    expect(liMatches).not.toBeNull();
    expect(liMatches!.length).toBeGreaterThanOrEqual(2);
  });

  test('addSection() wraps each article in an <a> tag with an href', () => {
    const html = new HTMLBuilder()
      .addSection('Technology', techArticles)
      .build();

    expect(html).toContain('href="https://tech.example.com/ai"');
    expect(html).toContain('AI Breakthrough Announced');
    expect(html).toContain('href="https://tech.example.com/chip"');
  });

  test('multiple addSection() calls produce multiple <h2> tags', () => {
    const html = new HTMLBuilder()
      .addHeader('Daily News Digest')
      .addSection('Technology', techArticles)
      .addSection('Sports', sportsArticles)
      .build();

    const h2Matches = html.match(/<h2>/g);
    expect(h2Matches).not.toBeNull();
    expect(h2Matches!.length).toBe(2);
  });

  test('addFooter() closes the HTML document with </html>', () => {
    const html = new HTMLBuilder()
      .addHeader('Daily News Digest')
      .addFooter()
      .build();

    expect(html).toContain('</html>');
    expect(html).toContain('<footer');
  });

  test('full builder chain produces valid HTML structure', () => {
    const html = new HTMLBuilder()
      .addHeader('Daily News Digest')
      .addSection('Technology', techArticles)
      .addSection('Sports', sportsArticles)
      .addFooter()
      .build();

    // Document structure
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<html');
    expect(html).toContain('<head>');
    expect(html).toContain('<body>');
    expect(html).toContain('</body>');
    expect(html).toContain('</html>');

    // Content
    expect(html).toContain('<h1>');
    const h2Count = (html.match(/<h2>/g) ?? []).length;
    expect(h2Count).toBe(2);
  });

  test('addSection() with empty articles array renders a fallback message', () => {
    const html = new HTMLBuilder()
      .addSection('Science', [])
      .build();

    expect(html).toContain('No articles found');
  });

  test('HTML special characters in titles are escaped', () => {
    const maliciousArticles: Article[] = [
      {
        title: '<script>alert("xss")</script>',
        url: 'https://safe.example.com',
        source: 'TestSource',
      },
    ];
    const html = new HTMLBuilder()
      .addSection('Technology', maliciousArticles)
      .build();

    // The raw <script> tag must NOT appear in the output
    expect(html).not.toContain('<script>alert');
    // The escaped version should be present
    expect(html).toContain('&lt;script&gt;');
  });
});
