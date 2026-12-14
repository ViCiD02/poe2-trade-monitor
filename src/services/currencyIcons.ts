/**
 * Currency icons come from the official trade API static data, so the app shows
 * a picture for every currency, including the new ones added with game patches.
 */

const STATIC_DATA_URL = 'https://www.pathofexile.com/api/trade2/data/static';
const ICON_BASE = 'https://web.poecdn.com';

let iconCache: Record<string, string> | null = null;
let loadingPromise: Promise<Record<string, string>> | null = null;

/**
 * Turns a currency id or name into one simple key.
 * Example: "Orb of Alchemy" -> "orb-of-alchemy", "greater-chaos-orb" stays as is.
 */
export function normalizeCurrency(currency: string): string {
  return currency.trim().toLowerCase().replace(/\s+/g, '-');
}

function addKey(map: Record<string, string>, key: string, url: string) {
  const name = normalizeCurrency(key);
  if (!name || map[name]) return;
  map[name] = url;
  // "Orb of Alchemy" and "orb-of-alchemy" should also match "alchemy".
  if (name.startsWith('orb-of-')) {
    const short = name.replace('orb-of-', '');
    if (!map[short]) map[short] = url;
  }
}

/**
 * Loads the currency id -> icon URL map once. Returns an empty map when offline.
 */
export async function loadCurrencyIcons(): Promise<Record<string, string>> {
  if (iconCache) return iconCache;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      const response = await fetch(STATIC_DATA_URL, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      if (!response.ok) {
        throw new Error(`Currency icon list failed: ${response.status}`);
      }

      const data = await response.json();
      const map: Record<string, string> = {};

      for (const group of data.result || []) {
        for (const entry of group.entries || []) {
          if (!entry.image) continue;
          const url = entry.image.startsWith('http') ? entry.image : `${ICON_BASE}${entry.image}`;
          addKey(map, entry.id, url);
          if (entry.text) addKey(map, entry.text, url);
        }
      }

      iconCache = map;
      return map;
    } catch (error) {
      console.log('Could not load currency icons:', error);
      return {};
    } finally {
      loadingPromise = null;
    }
  })();

  return loadingPromise;
}

export function getCachedCurrencyIcon(currency: string): string | undefined {
  if (!iconCache) return undefined;
  return iconCache[normalizeCurrency(currency)];
}
