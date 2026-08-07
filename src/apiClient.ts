import axios from 'axios';
import { ConfigService } from './ConfigService';
import { Article } from './deduplication';

/**
 * Raw shape of a single article as returned by the GNews API.
 */
interface GNewsArticle {
  title: string;
  url: string;
  source: {
    name: string;
    url: string;
  };
}

/**
 * Root shape of the GNews API response for top-headlines.
 */
interface GNewsResponse {
  totalArticles: number;
  articles: GNewsArticle[];
}

/**
 * Base URL for the GNews top-headlines endpoint.
 */
const GNEWS_BASE_URL = 'https://gnews.io/api/v4/top-headlines';

/**
 * Fetches up to 10 news articles for the given category from the GNews API.
 *
 * Uses the API key stored in ConfigService (Singleton) to authenticate.
 * Maps the raw GNews response to the canonical Article shape used
 * throughout the application.
 *
 * @param category - A news topic string (e.g. "technology", "sports").
 * @returns        A promise resolving to an array of Article objects.
 * @throws         Re-throws network or API errors with a descriptive message.
 */
export async function fetchNewsForCategory(category: string): Promise<Article[]> {
  const apiKey = ConfigService.getInstance().getApiKey();

  try {
    const response = await axios.get<GNewsResponse>(GNEWS_BASE_URL, {
      params: {
        topic: category,
        lang: 'en',
        max: 10,
        apikey: apiKey,
      },
    });

    return response.data.articles.map((article: GNewsArticle): Article => ({
      title: article.title,
      url: article.url,
      source: article.source?.name ?? 'Unknown',
    }));
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 'N/A';
      const message = (error.response?.data as { message?: string })?.message ?? error.message;
      throw new Error(`Failed to fetch news for category "${category}": [${status}] ${message}`);
    }
    throw error;
  }
}
