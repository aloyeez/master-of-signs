export interface WikipediaSearchResult {
  title: string;
  pageid: number;
  snippet: string;
}

export interface WikipediaPage {
  title: string;
  pageid: number;
  extract: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  url: string;
}

// Get Wikipedia API base URL - always use English Wikipedia
const getWikipediaApiBase = (lang: string = 'en'): string => {
  // Always use English Wikipedia for better content availability
  return `https://en.wikipedia.org/w/api.php`;
};

export const searchWikipedia = async (query: string, lang: string = 'en'): Promise<WikipediaSearchResult[]> => {
  try {
    // Always search in English
    const searchTerms = `${query} road sign traffic`;

    const params = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: searchTerms,
      format: 'json',
      origin: '*',
      srlimit: '5',
    });

    const response = await fetch(`${getWikipediaApiBase(lang)}?${params}`);
    const data = await response.json();

    if (data.query && data.query.search) {
      return data.query.search.map((result: any) => ({
        title: result.title,
        pageid: result.pageid,
        snippet: result.snippet.replace(/<[^>]*>/g, ''),
      }));
    }

    return [];
  } catch (error) {
    console.error('Error searching Wikipedia:', error);
    return [];
  }
};

export const getWikipediaPage = async (pageId: number, lang: string = 'en'): Promise<WikipediaPage | null> => {
  try {
    const params = new URLSearchParams({
      action: 'query',
      pageids: pageId.toString(),
      prop: 'extracts|pageimages|info',
      exintro: 'true',
      explaintext: 'true',
      piprop: 'thumbnail',
      pithumbsize: '300',
      inprop: 'url',
      format: 'json',
      origin: '*',
    });

    const response = await fetch(`${getWikipediaApiBase(lang)}?${params}`);
    const data = await response.json();

    if (data.query && data.query.pages) {
      const page = data.query.pages[pageId];

      if (page && !page.missing) {
        return {
          title: page.title,
          pageid: page.pageid,
          extract: page.extract || 'No description available.',
          thumbnail: page.thumbnail,
          url: page.fullurl || `https://en.wikipedia.org/?curid=${pageId}`,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching Wikipedia page:', error);
    return null;
  }
};

export const getWikipediaByTitle = async (title: string, lang: string = 'en'): Promise<WikipediaPage | null> => {
  try {
    const params = new URLSearchParams({
      action: 'query',
      titles: title,
      prop: 'extracts|pageimages|info',
      exintro: 'true',
      explaintext: 'true',
      piprop: 'thumbnail',
      pithumbsize: '300',
      inprop: 'url',
      format: 'json',
      origin: '*',
    });

    const response = await fetch(`${getWikipediaApiBase(lang)}?${params}`);
    const data = await response.json();

    if (data.query && data.query.pages) {
      const pages = Object.values(data.query.pages) as any[];
      const page = pages[0];

      if (page && !page.missing) {
        return {
          title: page.title,
          pageid: page.pageid,
          extract: page.extract || 'No description available.',
          thumbnail: page.thumbnail,
          url: page.fullurl || `https://en.wikipedia.org/?curid=${page.pageid}`,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching Wikipedia page by title:', error);
    return null;
  }
};

// Always use English Wikipedia page for road signs
const getWikipediaPageForLanguage = (lang: string): string => {
  return 'Road signs';
};

export const getRoadSignInfo = async (signName: string, lang: string = 'en'): Promise<WikipediaPage | null> => {
  try {
    // Strategy: Try to find specific article first, then fall back to general article

    // 1. Try specific formats for the sign name
    const directFormats = [
      signName, // Exact name (e.g., "Stop sign")
      `${signName} (road sign)`,
      `${signName} (traffic sign)`,
      `${signName} sign`,
    ];

    console.log(`Searching Wikipedia for: ${signName}`);

    for (const format of directFormats) {
      console.log(`Trying format: ${format}`);
      const directPage = await getWikipediaByTitle(format, lang);
      if (directPage && directPage.extract && directPage.extract !== 'No description available.') {
        console.log(`Found specific article: ${directPage.title}`);
        return directPage;
      }
    }

    // 2. Try searching Wikipedia for the sign
    console.log(`Searching Wikipedia with query...`);
    const searchResults = await searchWikipedia(signName, lang);

    if (searchResults.length > 0) {
      // Prioritize results that match the sign name closely
      for (const result of searchResults) {
        const title = result.title.toLowerCase();
        const searchName = signName.toLowerCase();

        // Check if title contains the sign name or is very similar
        if (title.includes(searchName) || searchName.includes(title)) {
          console.log(`Found matching search result: ${result.title}`);
          const page = await getWikipediaPage(result.pageid, lang);
          if (page && page.extract && page.extract !== 'No description available.') {
            return page;
          }
        }
      }

      // If no exact match, try any traffic-related result
      for (const result of searchResults) {
        const title = result.title.toLowerCase();
        if (title.includes('sign') || title.includes('traffic') ||
            title.includes('road') || title.includes('highway')) {
          console.log(`Found traffic-related result: ${result.title}`);
          const page = await getWikipediaPage(result.pageid, lang);
          if (page && page.extract && page.extract !== 'No description available.') {
            return page;
          }
        }
      }
    }

    // 3. Last resort - return general "Road signs" article
    console.log(`No specific article found, returning general "Road signs" article`);
    const generalPage = getWikipediaPageForLanguage(lang);
    const mainPage = await getWikipediaByTitle(generalPage, lang);

    if (mainPage && mainPage.extract && mainPage.extract !== 'No description available.') {
      return {
        ...mainPage,
        title: `Road Signs - ${signName}`,
      };
    }

    return null;
  } catch (error) {
    console.error('Error getting road sign info:', error);
    return null;
  }
};

const wikiCache = new Map<string, WikipediaPage>();

export const getCachedRoadSignInfo = async (signName: string, lang: string = 'en'): Promise<WikipediaPage | null> => {
  // Always use English, ignore lang parameter
  const cacheKey = `${signName.toLowerCase()}-en`;

  if (wikiCache.has(cacheKey)) {
    return wikiCache.get(cacheKey)!;
  }

  const result = await getRoadSignInfo(signName, 'en');

  if (result) {
    wikiCache.set(cacheKey, result);
  }

  return result;
};
