import * as fs from 'fs';
import * as path from 'path';

/**
 * Shape of the config.json file.
 */
interface AppConfig {
  apiKey: string;
  categories: string[];
  outputFile: string;
}

/**
 * ConfigService — Singleton pattern.
 *
 * Ensures the config.json file is read exactly once and provides
 * a single global access point for application configuration.
 */
export class ConfigService {
  private static instance: ConfigService | null = null;
  private readonly config: AppConfig;

  /**
   * Private constructor prevents direct instantiation.
   * Reads and parses config.json on first (and only) creation.
   */
  private constructor() {
    const configPath = path.resolve(process.cwd(), 'config.json');

    if (!fs.existsSync(configPath)) {
      throw new Error(
        `config.json not found at ${configPath}.\n` +
          'Please copy config.json.example to config.json and add your API key.'
      );
    }

    const raw = fs.readFileSync(configPath, 'utf-8');
    this.config = JSON.parse(raw) as AppConfig;

    if (!this.config.apiKey || this.config.apiKey === 'YOUR_GNEWS_API_KEY_HERE') {
      throw new Error('Please set a valid apiKey in config.json.');
    }

    if (!Array.isArray(this.config.categories) || this.config.categories.length !== 5) {
      throw new Error('config.json must have a "categories" array with exactly 5 elements.');
    }

    if (!this.config.outputFile) {
      throw new Error('config.json must have an "outputFile" field.');
    }
  }

  /**
   * Returns the single shared instance of ConfigService.
   * Creates it on the first call.
   */
  public static getInstance(): ConfigService {
    if (ConfigService.instance === null) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  /** Returns the GNews API key. */
  public getApiKey(): string {
    return this.config.apiKey;
  }

  /** Returns the list of news categories to fetch. */
  public getCategories(): string[] {
    return this.config.categories;
  }

  /** Returns the path where the HTML digest should be written. */
  public getOutputFile(): string {
    return this.config.outputFile;
  }

  /**
   * Resets the singleton instance.
   * Intended for use in unit tests only.
   */
  public static resetInstance(): void {
    ConfigService.instance = null;
  }
}
