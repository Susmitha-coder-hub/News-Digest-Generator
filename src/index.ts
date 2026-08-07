import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from './ConfigService';
import { fetchNewsForCategory } from './apiClient';
import { deduplicateArticles, Article } from './deduplication';
import { HTMLBuilder } from './HTMLBuilder';

/**
 * Core application pipeline — exported so it can be called directly
 * by unit tests without triggering a real process entry point.
 *
 * Orchestration steps:
 *  1. Load config via Singleton ConfigService
 *  2. Fetch articles for each of the 5 categories
 *  3. Deduplicate the combined article pool
 *  4. Re-group unique articles back into their original categories
 *  5. Build the HTML digest using the Builder pattern
 *  6. Write the file to disk
 */
export async function run(): Promise<void> {
  console.log('🗞  Automated News Digest Generator');
  console.log('=====================================\n');

  // ── Step 1: Load configuration (Singleton) ─────────────────────────
  const config = ConfigService.getInstance();
  const categories = config.getCategories();
  const outputFile = config.getOutputFile();

  console.log(`📋 Categories: ${categories.join(', ')}`);
  console.log(`📁 Output:     ${outputFile}\n`);

  // ── Step 2: Fetch articles for each category ────────────────────────
  const categoryMap = new Map<string, Article[]>();
  const allArticles: Article[] = [];

  /** Small helper to pause between API calls (GNews free tier: 1 req/sec). */
  const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];
    process.stdout.write(`  ⬇  Fetching "${category}"... `);
    try {
      const articles = await fetchNewsForCategory(category);
      categoryMap.set(category, articles);
      allArticles.push(...articles);
      console.log(`✓  ${articles.length} articles`);
    } catch (err) {
      console.error(`✗  Failed: ${(err as Error).message}`);
      // Populate with empty array so the category still appears in output
      categoryMap.set(category, []);
    }
    // Respect the free-tier rate limit (1 request/second) between calls
    if (i < categories.length - 1) {
      await sleep(1100);
    }
  }

  console.log(`\n📦 Total fetched (before dedup): ${allArticles.length} articles`);

  // ── Step 3: Deduplicate across all categories ───────────────────────
  const uniqueArticles = deduplicateArticles(allArticles);
  console.log(`✂️  After deduplication:         ${uniqueArticles.length} articles\n`);

  // Build a set of URLs that survived deduplication for fast lookup
  const uniqueUrls = new Set(uniqueArticles.map((a) => a.url));

  // ── Step 4: Re-group unique articles by their original category ─────
  const uniqueCategoryMap = new Map<string, Article[]>();
  for (const category of categories) {
    const originalArticles = categoryMap.get(category) ?? [];
    const filtered = originalArticles.filter((a) => uniqueUrls.has(a.url));
    uniqueCategoryMap.set(category, filtered);
  }

  // ── Step 5: Build HTML using the Builder pattern ────────────────────
  const builder = new HTMLBuilder();
  builder.addHeader('Daily News Digest');

  for (const category of categories) {
    const articles = uniqueCategoryMap.get(category) ?? [];
    // Capitalise the category label for display
    const label = category.charAt(0).toUpperCase() + category.slice(1);
    builder.addSection(label, articles);
  }

  builder.addFooter();
  const htmlContent = builder.build();

  // ── Step 6: Write HTML to disk ──────────────────────────────────────
  const outputPath = path.resolve(process.cwd(), outputFile);
  const outputDir = path.dirname(outputPath);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log(`📂 Created directory: ${outputDir}`);
  }

  fs.writeFileSync(outputPath, htmlContent, 'utf-8');

  console.log(`\n✅ Digest written to: ${outputPath}`);
  console.log('   Open it in your browser to view the results.\n');
}

// ── Entry point ─────────────────────────────────────────────────────────────
// Only execute automatically when this file is run directly (not imported).
// This guard allows tests to import `run` without triggering side effects.
if (require.main === module) {
  run().catch((err) => {
    console.error('\n❌ Fatal error:', (err as Error).message);
    process.exit(1);
  });
}
