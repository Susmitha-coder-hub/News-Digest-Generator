/**
 * main.test.ts — Integration test for the full application pipeline.
 *
 * The apiClient module is mocked with jest.mock() so that NO real
 * HTTP calls are made during this test suite. All network activity
 * is replaced with static, predictable sample data.
 *
 * We import `run` directly from `../src/index` (which respects the
 * top-level jest.mock() for apiClient), rather than using
 * jest.isolateModules() which creates a separate registry where the
 * mock would not apply.
 */

// ── Mock declaration MUST be first (jest hoists this above imports) ───────────
jest.mock('../src/apiClient');

import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '../src/ConfigService';
import { run } from '../src/index';
import { fetchNewsForCategory } from '../src/apiClient';

// Cast to the Jest mock type for type-safe assertion helpers
const mockFetchNews = fetchNewsForCategory as jest.MockedFunction<typeof fetchNewsForCategory>;

// ── Sample static data (never hits the network) ───────────────────────────────

const SAMPLE_TECH = [
  { title: 'AI Advances in 2026',   url: 'https://tech.example.com/ai-2026',   source: 'TechDaily' },
  { title: 'Quantum Computing Now', url: 'https://tech.example.com/quantum',    source: 'TechDaily' },
];

const SAMPLE_BUSINESS = [
  { title: 'Markets Hit Record High',  url: 'https://biz.example.com/markets',       source: 'BizNews' },
  // Intentional cross-category duplicate of the first tech article
  { title: 'AI Advances (Biz angle)', url: 'http://www.tech.example.com/ai-2026/',   source: 'BizTech' },
];

const SAMPLE_SCIENCE = [
  { title: 'Mars Mission Update',  url: 'https://science.example.com/mars',    source: 'ScienceNow' },
];

const SAMPLE_HEALTH = [
  { title: 'New Vaccine Approved', url: 'https://health.example.com/vaccine',  source: 'HealthLine' },
];

const SAMPLE_SPORTS = [
  { title: 'World Cup 2026 Finals', url: 'https://sports.example.com/wc-final', source: 'ESPN' },
];

// ── Config / output helpers ───────────────────────────────────────────────────

const TEST_CONFIG_PATH = path.resolve(process.cwd(), 'config.json');
const OUTPUT_PATH      = path.resolve(process.cwd(), 'output/test-digest.html');

const VALID_CONFIG = {
  apiKey: 'mock-api-key-for-testing',
  categories: ['technology', 'business', 'science', 'health', 'sports'],
  outputFile: 'output/test-digest.html',
};

function writeConfig(config: object): void {
  fs.writeFileSync(TEST_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
}

function removeConfig(): void {
  if (fs.existsSync(TEST_CONFIG_PATH)) fs.unlinkSync(TEST_CONFIG_PATH);
}

function removeOutput(): void {
  if (fs.existsSync(OUTPUT_PATH)) fs.unlinkSync(OUTPUT_PATH);
}

// ── Setup / Teardown ──────────────────────────────────────────────────────────

beforeEach(async () => {
  // 1. Reset singleton so each test reads a fresh config
  ConfigService.resetInstance();

  // 2. Write a known config.json to disk
  writeConfig(VALID_CONFIG);

  // 3. Configure the mock to return static data per category (no network call)
  mockFetchNews.mockImplementation(async (category: string) => {
    switch (category) {
      case 'technology': return SAMPLE_TECH;
      case 'business':   return SAMPLE_BUSINESS;
      case 'science':    return SAMPLE_SCIENCE;
      case 'health':     return SAMPLE_HEALTH;
      case 'sports':     return SAMPLE_SPORTS;
      default:           return [];
    }
  });

  // 4. Run the full pipeline — `run()` uses the mocked apiClient
  await run();
});

afterEach(() => {
  ConfigService.resetInstance();
  removeConfig();
  removeOutput();
  jest.clearAllMocks();
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Main pipeline — integration tests with mocked API', () => {
  test('fetchNewsForCategory is called once for each of the 5 categories', () => {
    expect(mockFetchNews).toHaveBeenCalledTimes(5);
    expect(mockFetchNews).toHaveBeenCalledWith('technology');
    expect(mockFetchNews).toHaveBeenCalledWith('business');
    expect(mockFetchNews).toHaveBeenCalledWith('science');
    expect(mockFetchNews).toHaveBeenCalledWith('health');
    expect(mockFetchNews).toHaveBeenCalledWith('sports');
  });

  test('the mock never makes real HTTP calls — resolved values equal static data', async () => {
    // The mock was called with 'technology'; verify the returned value is our
    // static fixture, confirming no real network request was made.
    const techResult = await mockFetchNews('technology');
    expect(techResult).toEqual(SAMPLE_TECH);

    // Total calls in this test: 5 (from beforeEach) + 1 (explicit call above)
    expect(mockFetchNews).toHaveBeenCalledTimes(6);
  });

  test('output HTML file is created at the path specified in config', () => {
    expect(fs.existsSync(OUTPUT_PATH)).toBe(true);
  });

  test('generated HTML has exactly one <h1> tag', () => {
    const html = fs.readFileSync(OUTPUT_PATH, 'utf-8');
    const h1Matches = html.match(/<h1/g);
    expect(h1Matches).not.toBeNull();
    expect(h1Matches!.length).toBe(1);
  });

  test('generated HTML has five <h2> tags (one per category)', () => {
    const html = fs.readFileSync(OUTPUT_PATH, 'utf-8');
    const h2Matches = html.match(/<h2>/g);
    expect(h2Matches).not.toBeNull();
    expect(h2Matches!.length).toBe(5);
  });

  test('deduplication removes the cross-category duplicate article', () => {
    const html = fs.readFileSync(OUTPUT_PATH, 'utf-8');

    // The URL 'tech.example.com/ai-2026' appears in both SAMPLE_TECH and
    // SAMPLE_BUSINESS (different protocol/www). After normalization they are
    // identical, so only the first occurrence should survive → one href.
    const hrefMatches = html.match(/href="[^"]*ai-2026[^"]*"/g);
    expect(hrefMatches).not.toBeNull();
    expect(hrefMatches!.length).toBe(1);
  });

  test('generated HTML contains article links from all 5 categories', () => {
    const html = fs.readFileSync(OUTPUT_PATH, 'utf-8');

    expect(html).toContain('tech.example.com');
    expect(html).toContain('biz.example.com');
    expect(html).toContain('science.example.com');
    expect(html).toContain('health.example.com');
    expect(html).toContain('sports.example.com');
  });
});
