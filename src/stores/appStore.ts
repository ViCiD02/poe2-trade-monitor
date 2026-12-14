import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { getSetting, setSetting, getPendingSales, getConfirmedSales, getTotalEarnings, getRecentSalesCount, getListings, Sale, Listing } from '../database/salesDb';
import { STORAGE_KEYS, DEFAULT_LEAGUE } from '../utils/constants';
import { parseTradeUrl, fetchTradeLeagues } from '../services/poe2TradeApi';
import { loadCurrencyIcons } from '../services/currencyIcons';

interface AppState {
  poesessid: string;
  accountName: string;
  league: string;
  tradeUrl: string;
  searchQuery: any;
  availableLeagues: string[];
  isPolling: boolean;
  lastPollTime: string | null;
  pendingSales: Sale[];
  recentSales: Sale[];
  activeListings: Listing[];
  totalEarnings: { currency: string; total: number }[];
  salesCount24h: number;
  isLoading: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  setPoeSessionId: (id: string) => Promise<void>;
  setAccountName: (name: string) => Promise<void>;
  setLeague: (league: string) => Promise<void>;
  setTradeUrl: (url: string) => Promise<boolean>;
  refreshData: () => Promise<void>;
  setPolling: (polling: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  poesessid: '',
  accountName: '',
  league: DEFAULT_LEAGUE,
  tradeUrl: '',
  searchQuery: null,
  availableLeagues: [],
  isPolling: false,
  lastPollTime: null,
  pendingSales: [],
  recentSales: [],
  activeListings: [],
  totalEarnings: [],
  salesCount24h: 0,
  isLoading: false,
  error: null,

  initialize: async () => {
    set({ isLoading: true, error: null });
    try {
      const savedSessionId = await SecureStore.getItemAsync(STORAGE_KEYS.POESESSID);
      const savedLeague = await getSetting(STORAGE_KEYS.LEAGUE);
      const savedAccount = await getSetting('account_name');
      const savedTradeUrl = await getSetting('trade_url');

      let parsedQuery = null;
      let detectedLeague = savedLeague || DEFAULT_LEAGUE;

      if (savedTradeUrl) {
        const parsed = parseTradeUrl(savedTradeUrl);
        if (parsed) {
          parsedQuery = parsed.query;
          detectedLeague = parsed.league;
        }
      }

      set({
        poesessid: savedSessionId || '',
        accountName: savedAccount || '',
        league: detectedLeague,
        tradeUrl: savedTradeUrl || '',
        searchQuery: parsedQuery,
      });

      await get().refreshData();

      // Best effort: the app still works offline with the saved league.
      try {
        set({ availableLeagues: await fetchTradeLeagues() });
      } catch (error) {
        console.log('Could not load the league list:', error);
      }

      // Load the currency pictures once, so they show beside the prices.
      loadCurrencyIcons();
    } catch (error) {
      set({ error: `Initialization failed: ${error}` });
    } finally {
      set({ isLoading: false });
    }
  },

  setPoeSessionId: async (id: string) => {
    await SecureStore.setItemAsync(STORAGE_KEYS.POESESSID, id);
    set({ poesessid: id });
  },

  setAccountName: async (name: string) => {
    await setSetting('account_name', name);
    set({ accountName: name });
  },

  setLeague: async (league: string) => {
    await setSetting(STORAGE_KEYS.LEAGUE, league);
    set({ league });
    await get().refreshData();
  },

  setTradeUrl: async (url: string) => {
    const parsed = parseTradeUrl(url);
    
    if (!parsed) {
      set({ error: 'Invalid trade URL. Please paste the full URL from the trade site.' });
      return false;
    }

    await setSetting('trade_url', url);
    await setSetting(STORAGE_KEYS.LEAGUE, parsed.league);
    set({
      tradeUrl: url,
      searchQuery: parsed.query,
      league: parsed.league,
    });
    return true;
  },

  refreshData: async () => {
    const { league } = get();
    if (!league) return;

    try {
      const [pending, confirmed, earnings, count24h, listings] = await Promise.all([
        getPendingSales(),
        getConfirmedSales(20),
        getTotalEarnings(),
        getRecentSalesCount(24),
        getListings(league),
      ]);

      set({
        pendingSales: pending,
        recentSales: confirmed,
        totalEarnings: earnings,
        salesCount24h: count24h,
        activeListings: listings,
      });
    } catch (error) {
      set({ error: `Failed to refresh data: ${error}` });
    }
  },

  setPolling: (polling: boolean) => {
    set({ isPolling: polling, lastPollTime: new Date().toISOString() });
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));
