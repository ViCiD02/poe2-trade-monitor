import { DEFAULT_LEAGUE, LEAGUE_API_URL } from '../utils/constants';
import * as pako from 'pako';

export interface TradeSearchResult {
  id: string;
  listing: {
    method: string;
    indexed: string;
    stash: {
      name: string;
      x: number;
      y: number;
      boosted: boolean;
    };
    account: {
      name: string;
      realm: string;
      language: string;
    };
    price: {
      type: string;
      amount: number;
      currency: string;
    };
  };
  item: {
    id: string;
    name: string;
    type: string;
    typeLine: string;
    baseType: string;
    icon: string;
    league: string;
    rarity: string;
    ilvl: number;
    properties: any[];
    implicitMods: any[];
    explicitMods: any[];
    fracturedMods: any[];
    craftedMods: any[];
    runeMods: any[];
    enchantMods: any[];
    flavourText: string[];
    frameType: number;
    stackSize: number;
    socketedItems: any[];
  };
}

export interface TradeSearchResponse {
  id: string;
  result: string[];
  total: number;
  inexact: boolean;
  next_change_id?: string;
}

function base64UrlToBase64(base64Url: string): string {
  let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return base64;
}

function decodeTradeQuery(encodedQuery: string): any {
  try {
    const base64 = base64UrlToBase64(encodedQuery);
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const decompressed = pako.ungzip(bytes);
    const textDecoder = new TextDecoder();
    const jsonStr = textDecoder.decode(decompressed);
    const innerQuery = JSON.parse(jsonStr);
    
    return { query: innerQuery, sort: { indexed: 'desc' } };
  } catch (error) {
    console.error('Failed to decode trade query:', error);
    return null;
  }
}

export interface TradeLeague {
  id: string;
  realm: string;
  text: string;
}

let leagueCache: { ids: string[]; at: number } | null = null;

/**
 * Reads the current trade2 leagues. Cached for one hour.
 */
export async function fetchTradeLeagues(force: boolean = false): Promise<string[]> {
  const now = Date.now();
  if (!force && leagueCache && now - leagueCache.at < 60 * 60 * 1000) {
    return leagueCache.ids;
  }

  const response = await fetch(LEAGUE_API_URL, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  });

  if (!response.ok) {
    throw new Error(`League list failed: ${response.status}`);
  }

  const data = await response.json();
  const leagues: TradeLeague[] = data.result || [];
  const ids = leagues.filter((l) => l.realm === 'poe2').map((l) => l.id);

  leagueCache = { ids, at: now };
  return ids;
}

export function parseTradeUrl(url: string): { league: string; query: any } | null {
  try {
    console.log('Parsing trade URL:', url.substring(0, 100) + '...');
    const match = url.match(/\/trade2\/search\/[^/]+\/([^/]+)\/(.+)$/);
    if (!match) {
      console.log('URL regex did not match');
      return null;
    }

    const league = decodeURIComponent(match[1]);
    const encodedQuery = match[2];
    console.log('League:', league);
    console.log('Encoded query length:', encodedQuery.length);
    
    const query = decodeTradeQuery(encodedQuery);
    console.log('Decoded query:', JSON.stringify(query));

    if (!query) {
      console.log('Query decode failed');
      return null;
    }

    return { league, query };
  } catch (error) {
    console.error('Failed to parse trade URL:', error);
    return null;
  }
}

export class POE2TradeApi {
  private poesessid: string;
  private league: string;
  private searchQuery: any;
  /** Problems from the last fetchListings call, so the screen can show them. */
  public lastErrors: string[] = [];

  constructor(poesessid: string, league: string = DEFAULT_LEAGUE, searchQuery?: any) {
    this.poesessid = poesessid;
    this.league = league;
    this.searchQuery = searchQuery;
  }

  private getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'Cookie': `POESESSID=${this.poesessid}`,
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Origin': 'https://www.pathofexile.com',
      'Referer': 'https://www.pathofexile.com/trade2/',
    };
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async search(query?: any): Promise<TradeSearchResponse> {
    const searchQuery = query || this.searchQuery;
    if (!searchQuery) {
      throw new Error('No search query configured');
    }

    const leagueParam = encodeURIComponent(this.league);
    const url = `https://www.pathofexile.com/api/trade2/search/${leagueParam}`;
    
    console.log('Searching with user query...');

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(searchQuery),
    });

    const responseText = await response.text();
    console.log('Response status:', response.status);

    if (!response.ok) {
      throw new Error(`Trade search failed: ${response.status} - ${responseText.substring(0, 200)}`);
    }

    return JSON.parse(responseText);
  }

  async fetchListings(ids: string[], searchId?: string): Promise<TradeSearchResult[]> {
    if (ids.length === 0) return [];
    
    const batchedResults: TradeSearchResult[] = [];
    const batchSize = 5;
    // The trade site allows a limited number of calls. Never retry without end.
    const maxTries = 3;

    this.lastErrors = [];

    for (let i = 0; i < ids.length; i += batchSize) {
      const batch = ids.slice(i, i + batchSize);
      const queryParam = searchId ? `?query=${searchId}` : '';
      const url = `https://www.pathofexile.com/api/trade2/fetch/${batch.join(',')}${queryParam}`;

      for (let attempt = 1; attempt <= maxTries; attempt++) {
        await this.delay(1500);

        const response = await fetch(url, {
          method: 'GET',
          headers: this.getHeaders(),
        });

        if (response.status === 429) {
          const retryAfter = Number(response.headers.get('Retry-After'));
          const waitMs = retryAfter > 0 ? retryAfter * 1000 : 5000 * attempt;

          if (attempt === maxTries) {
            const message = 'The trade site is rate limiting. Wait a minute, then tap Check for Sales again.';
            if (!this.lastErrors.includes(message)) this.lastErrors.push(message);
            break;
          }

          console.log(`Rate limited. Waiting ${Math.round(waitMs / 1000)}s (try ${attempt} of ${maxTries})...`);
          await this.delay(waitMs);
          continue;
        }

        if (!response.ok) {
          const message = `Item fetch failed: ${response.status}`;
          if (!this.lastErrors.includes(message)) this.lastErrors.push(message);
          console.error(message);
          break;
        }

        const data = await response.json();
        if (data.result) {
          batchedResults.push(...data.result);
        }
        break;
      }
    }

    return batchedResults;
  }

  setSearchQuery(query: any): void {
    this.searchQuery = query;
  }

  getLeague(): string {
    return this.league;
  }

  setLeague(league: string): void {
    this.league = league;
  }
}

export const createTradeApi = (poesessid: string, league?: string, searchQuery?: any) => {
  return new POE2TradeApi(poesessid, league, searchQuery);
};
