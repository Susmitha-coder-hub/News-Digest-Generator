import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '../src/ConfigService';

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Path to a temporary config.json created during tests.
 * We write it to the project root so ConfigService can find it via process.cwd().
 */
const TEST_CONFIG_PATH = path.resolve(process.cwd(), 'config.json');

const VALID_CONFIG = {
  apiKey: 'test-api-key-12345',
  categories: ['technology', 'business', 'science', 'health', 'sports'],
  outputFile: 'output/digest.html',
};

function writeConfig(config: object): void {
  fs.writeFileSync(TEST_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
}

function removeConfig(): void {
  if (fs.existsSync(TEST_CONFIG_PATH)) {
    fs.unlinkSync(TEST_CONFIG_PATH);
  }
}

// ── Setup / Teardown ──────────────────────────────────────────────────────────

beforeEach(() => {
  // Reset the singleton so each test starts fresh
  ConfigService.resetInstance();
  writeConfig(VALID_CONFIG);
});

afterEach(() => {
  ConfigService.resetInstance();
  removeConfig();
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('ConfigService — Singleton Pattern', () => {
  test('getInstance() returns the same object instance on repeated calls', () => {
    const instance1 = ConfigService.getInstance();
    const instance2 = ConfigService.getInstance();

    // Strict reference equality — the core Singleton guarantee
    expect(instance1).toBe(instance2);
  });

  test('getInstance() returns a ConfigService object', () => {
    const instance = ConfigService.getInstance();
    expect(instance).toBeInstanceOf(ConfigService);
  });

  test('getApiKey() returns the key from config.json', () => {
    const instance = ConfigService.getInstance();
    expect(instance.getApiKey()).toBe('test-api-key-12345');
  });

  test('getCategories() returns the 5 categories from config.json', () => {
    const instance = ConfigService.getInstance();
    expect(instance.getCategories()).toEqual([
      'technology', 'business', 'science', 'health', 'sports',
    ]);
  });

  test('getOutputFile() returns the output path from config.json', () => {
    const instance = ConfigService.getInstance();
    expect(instance.getOutputFile()).toBe('output/digest.html');
  });

  test('throws an error when config.json is missing', () => {
    removeConfig();
    expect(() => ConfigService.getInstance()).toThrow('config.json not found');
  });

  test('throws an error when categories array does not have exactly 5 elements', () => {
    writeConfig({ ...VALID_CONFIG, categories: ['technology', 'business'] });
    expect(() => ConfigService.getInstance()).toThrow(
      'categories" array with exactly 5 elements'
    );
  });

  test('throws an error when the API key is the placeholder value', () => {
    writeConfig({ ...VALID_CONFIG, apiKey: 'YOUR_GNEWS_API_KEY_HERE' });
    expect(() => ConfigService.getInstance()).toThrow('valid apiKey');
  });
});
