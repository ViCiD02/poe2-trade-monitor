import * as SQLite from 'expo-sqlite';

export interface Sale {
  id?: number;
  item_name: string;
  item_type?: string;
  price_amount: number;
  price_currency: string;
  sold_at: string;
  league: string;
  listing_id?: string;
  status: 'pending' | 'confirmed' | 'delisted';
}

export interface Listing {
  id: string;
  item_name: string;
  item_type?: string;
  icon?: string;
  stats?: string;
  price_amount: number;
  price_currency: string;
  first_seen: string;
  last_seen: string;
  league: string;
  seller_account?: string;
}

export interface Settings {
  key: string;
  value: string;
}

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  
  db = await SQLite.openDatabaseAsync('poe2_notifier.db');
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_name TEXT NOT NULL,
      item_type TEXT,
      price_amount REAL NOT NULL,
      price_currency TEXT NOT NULL,
      sold_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      league TEXT NOT NULL,
      listing_id TEXT,
      status TEXT DEFAULT 'pending'
    );
    
    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      item_name TEXT NOT NULL,
      item_type TEXT,
      icon TEXT,
      stats TEXT,
      price_amount REAL NOT NULL,
      price_currency TEXT NOT NULL,
      first_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
      league TEXT NOT NULL,
      seller_account TEXT
    );
    
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Migrate: add status column to existing sales table if missing
  try {
    await db.execAsync(`ALTER TABLE sales ADD COLUMN status TEXT DEFAULT 'pending'`);
  } catch (e) {
    // Column already exists, ignore
  }

  // Migrate: add icon column to existing listings table if missing
  try {
    await db.execAsync(`ALTER TABLE listings ADD COLUMN icon TEXT`);
  } catch (e) {
    // Column already exists, ignore
  }

  // Migrate: add stats column to existing listings table if missing
  try {
    await db.execAsync(`ALTER TABLE listings ADD COLUMN stats TEXT`);
  } catch (e) {
    // Column already exists, ignore
  }
  
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
    db = null;
  }
}

// Sales operations
export async function addSale(sale: Omit<Sale, 'id'>): Promise<number> {
  const database = await getDatabase();
  const result = await database.runAsync(
    `INSERT INTO sales (item_name, item_type, price_amount, price_currency, sold_at, league, listing_id, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    sale.item_name,
    sale.item_type || null,
    sale.price_amount,
    sale.price_currency,
    sale.sold_at || new Date().toISOString(),
    sale.league,
    sale.listing_id || null,
    sale.status || 'pending'
  );
  return result.lastInsertRowId;
}

export async function getSales(limit: number = 50, offset: number = 0): Promise<Sale[]> {
  const database = await getDatabase();
  return database.getAllAsync<Sale>(
    `SELECT * FROM sales ORDER BY sold_at DESC LIMIT ? OFFSET ?`,
    limit,
    offset
  );
}

export async function getPendingSales(): Promise<Sale[]> {
  const database = await getDatabase();
  return database.getAllAsync<Sale>(
    `SELECT * FROM sales WHERE status = 'pending' ORDER BY sold_at DESC`
  );
}

export async function getConfirmedSales(limit: number = 50): Promise<Sale[]> {
  const database = await getDatabase();
  return database.getAllAsync<Sale>(
    `SELECT * FROM sales WHERE status = 'confirmed' ORDER BY sold_at DESC LIMIT ?`,
    limit
  );
}

export async function confirmSale(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `UPDATE sales SET status = 'confirmed' WHERE id = ?`,
    id
  );
}

export async function dismissSale(id: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `UPDATE sales SET status = 'delisted' WHERE id = ?`,
    id
  );
}

export async function getSalesByLeague(league: string, limit: number = 50): Promise<Sale[]> {
  const database = await getDatabase();
  return database.getAllAsync<Sale>(
    `SELECT * FROM sales WHERE league = ? ORDER BY sold_at DESC LIMIT ?`,
    league,
    limit
  );
}

export async function getTotalEarnings(): Promise<{ currency: string; total: number }[]> {
  const database = await getDatabase();
  return database.getAllAsync<{ currency: string; total: number }>(
    `SELECT price_currency as currency, SUM(price_amount) as total 
     FROM sales WHERE status = 'confirmed' GROUP BY price_currency`
  );
}

export async function getRecentSalesCount(hours: number = 24): Promise<number> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM sales 
     WHERE status = 'confirmed' AND sold_at > datetime('now', '-' || ? || ' hours')`,
    hours
  );
  return result?.count || 0;
}

// Listing operations
export async function saveListing(listing: Listing): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO listings (id, item_name, item_type, icon, stats, price_amount, price_currency, first_seen, last_seen, league, seller_account)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    listing.id,
    listing.item_name,
    listing.item_type || null,
    listing.icon || null,
    listing.stats || null,
    listing.price_amount,
    listing.price_currency,
    listing.first_seen,
    listing.last_seen,
    listing.league,
    listing.seller_account || null
  );
}

export async function getListings(league: string): Promise<Listing[]> {
  const database = await getDatabase();
  return database.getAllAsync<Listing>(
    `SELECT * FROM listings WHERE league = ? ORDER BY last_seen DESC`,
    league
  );
}

export async function removeListing(id: string): Promise<boolean> {
  const database = await getDatabase();
  const result = await database.runAsync(
    `DELETE FROM listings WHERE id = ?`,
    id
  );
  return result.changes > 0;
}

export async function getStaleListings(staleMinutes: number = 30): Promise<Listing[]> {
  const database = await getDatabase();
  return database.getAllAsync<Listing>(
    `SELECT * FROM listings 
     WHERE last_seen < datetime('now', '-' || ? || ' minutes')`,
    staleMinutes
  );
}

// Settings operations
export async function getSetting(key: string): Promise<string | null> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Settings>(
    `SELECT value FROM settings WHERE key = ?`,
    key
  );
  return result?.value || null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
    key,
    value
  );
}

export async function getAllSettings(): Promise<Settings[]> {
  const database = await getDatabase();
  return database.getAllAsync<Settings>(`SELECT * FROM settings`);
}
