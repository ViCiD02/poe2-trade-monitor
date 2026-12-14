export const POE2_API_BASE = 'https://www.pathofexile.com/api';
export const POE2_TRADE_BASE = 'https://www.pathofexile.com/trade2';

// The trade league list is read from the API (see fetchTradeLeagues), because the
// challenge league changes with each game patch.
export const LEAGUE_API_URL = 'https://www.pathofexile.com/api/trade2/data/leagues';

export const CURRENCY_TYPES = [
  'chaos',
  'divine',
  'exalted',
  'mirror',
  'annulment',
  'orb of alchemy',
  'orb of regret',
  'fusing',
  'chromatic',
  'jeweller',
  'orb of fusing',
  'blessed',
  'regal',
  'vaal',
];

export const BACKGROUND_TASK_NAME = 'poe2-listing-check';

export const STORAGE_KEYS = {
  POESESSID: 'poe2_poesessid',
  LEAGUE: 'poe2_league',
  CHECK_INTERVAL: 'poe2_check_interval',
  PUSH_ENABLED: 'poe2_push_enabled',
  FCM_TOKEN: 'poe2_fcm_token',
};

export const DEFAULT_LEAGUE = 'Conquerors of Wraeclast';
