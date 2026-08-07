# Automated News Digest Generator

A Node.js/TypeScript command-line tool that fetches the top headlines from **5 news categories** via the [GNews API](https://gnews.io), deduplicates articles by URL normalization, and generates a styled **HTML digest** file.

This project demonstrates two classic software design patterns:

| Pattern | Where used |
|---------|-----------|
| **Singleton** | `ConfigService` — configuration is loaded once from `config.json` |
| **Builder** | `HTMLBuilder` — HTML document is assembled step-by-step |

---

## Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A free **GNews API key** — sign up at <https://gnews.io> (free tier available)

---

## Setup

1. **Clone the repository and install dependencies:**

   ```bash
   npm install
   ```

2. **Create your configuration file** from the provided example:

   ```bash
   # Windows (PowerShell)
   Copy-Item config.json.example config.json

   # macOS / Linux
   cp config.json.example config.json
   ```

---

## Configuration

Open `config.json` and replace the placeholder with your real GNews API key:

```json
{
  "apiKey": "YOUR_GNEWS_API_KEY_HERE",
  "categories": [
    "technology",
    "business",
    "science",
    "health",
    "sports"
  ],
  "outputFile": "output/digest.html"
}
```

| Field | Description |
|-------|-------------|
| `apiKey` | Your GNews API key |
| `categories` | Exactly **5** category strings (`technology`, `business`, `science`, `health`, `sports`, `entertainment`, `world`, `nation`) |
| `outputFile` | Relative path for the generated HTML file |

> **Note:** `config.json` is listed in `.gitignore` and will never be committed. Only `config.json.example` (with no real key) is tracked by Git.

---

## Running the Application

```bash
npm start
```

The script will:
1. Load your configuration
2. Fetch 10 articles per category from GNews
3. Deduplicate articles across categories by URL normalization
4. Build a styled HTML digest using the Builder pattern
5. Write the result to `output/digest.html`

Open `output/digest.html` in your browser to view the digest.

---

## Running Tests

```bash
npm test
```

The test suite runs entirely **offline** — all API calls are mocked with Jest, so no real network requests are made.

### Test files

| File | What it covers |
|------|---------------|
| `tests/ConfigService.test.ts` | Singleton identity check, getters, error handling |
| `tests/HTMLBuilder.test.ts` | Builder chain, `<h1>`/`<h2>`/`<ul>`/`<li>` structure, HTML escaping |
| `tests/deduplication.test.ts` | URL normalization, duplicate removal with controlled dataset |
| `tests/main.test.ts` | Full pipeline with `jest.mock('../src/apiClient')` — zero network calls |

---

## Project Structure

```
├── src/
│   ├── ConfigService.ts   # Singleton — loads config.json once
│   ├── apiClient.ts       # Fetches articles from GNews API
│   ├── deduplication.ts   # URL normalization + dedup logic
│   ├── HTMLBuilder.ts     # Builder pattern for HTML generation
│   └── index.ts           # Main orchestrator entrypoint
├── tests/
│   ├── ConfigService.test.ts
│   ├── HTMLBuilder.test.ts
│   ├── deduplication.test.ts
│   └── main.test.ts
├── config.json.example    # Configuration template (committed)
├── config.json            # Your real config (git-ignored)
├── package.json
├── tsconfig.json
└── jest.config.js
```

---

## Design Patterns

### Singleton — ConfigService

```ts
// Always returns the same instance
const config = ConfigService.getInstance();
config.getApiKey();       // → your GNews API key
config.getCategories();   // → ['technology', 'business', ...]
config.getOutputFile();   // → 'output/digest.html'
```

### Builder — HTMLBuilder

```ts
const html = new HTMLBuilder()
  .addHeader('Daily News Digest')
  .addSection('Technology', techArticles)
  .addSection('Sports', sportsArticles)
  .addFooter()
  .build();
```

---

## License

MIT
