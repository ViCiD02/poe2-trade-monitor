# PoE2 Trade Monitor

A Path of Exile 2 merchant tab monitor that tracks your trade listings, detects sales, and logs your earnings — all from your phone.

## Features

- **Real-time listing tracking** — monitors your merchant tab via the PoE2 trade API
- **Sale detection** — alerts you when an item disappears from your listings (potential sale)
- **Earnings dashboard** — tracks total income in Divine, Exalted, and other currencies
- **Item details** — tap any listing to see full item stats, mods, properties, and item level
- **Sales history** — browse confirmed sales with time filters (24h, 7 days, all time)
- **Search & sort** — filter active listings by name, sort by price or time
- **PoE2 themed UI** — dark gothic interface matching the game's aesthetic

## Screenshots

| Dashboard | Item Details | Sales History | Settings |
|-----------|-------------|---------------|----------|
| ![Dashboard](screenshots/dashboard.png) | ![Item Details](screenshots/item-detail.png) | ![Sales History](screenshots/sales-history.png) | ![Settings](screenshots/settings.png) |

| Setup Guide |
|-------------|
| ![Setup Guide](screenshots/setup-guide.png) |

## Installation

### Android (APK)

1. Download the latest APK from [Releases](https://github.com/blltjnr02/poe2-trade-monitor/releases)
2. Transfer the APK to your Android device (USB, cloud storage, etc.)
3. On your device, open the APK file
4. If prompted, allow installation from unknown sources
5. Install and open the app

### Development (Expo Go)

```bash
git clone https://github.com/blltjnr02/poe2-trade-monitor.git
cd poe2-trade-monitor
npm install
npx expo start
```

Scan the QR code with Expo Go on your device.

## Setup Guide

### Step 1: Get Your Trade Search URL

1. Open your browser and go to [pathofexile.com/trade2](https://www.pathofexile.com/trade2)
2. Select the current league from the dropdown at the top (e.g. "Conquerors of Wraeclast")
3. Click on **Trade Filters** to expand the filters section
4. Find the **Seller Account** field and type your PoE2 account name (e.g. `MyAccount#1234`)
   - Your account name includes the `#` and numbers (e.g. `Steve#4567`)
5. You can also set:
   - "Collapse Listings by Account" → No
   - "Sale Type" → Buyout or Fixed Price
   - "Buyout Price" → set min/max if you want to filter by price
6. Click the **Search** button
7. Make sure you see your items in the results before copying the URL
8. Copy the full URL from your browser's address bar

### Step 2: Get Your POESESSID

1. Log in to [pathofexile.com](https://www.pathofexile.com) in your browser
2. Open your browser's Developer Tools (F12 or Right-click → Inspect)
3. Go to the **Application** tab (Chrome) or **Storage** tab (Firefox)
4. Click on **Cookies** → `https://www.pathofexile.com`
5. Find the cookie named `POESESSID`
6. Copy its value (a long string of letters and numbers)

> **Note:** Your POESESSID may expire. If the app stops working, log in to pathofexile.com again and copy the new POESESSID.

### Step 3: Configure the App

1. Open the **Settings** tab in the app
2. Paste your Trade Search URL into the **Trade Search URL** field and tap **Save Trade URL**
3. Paste your POESESSID into the **POESESSID** field and tap **Save POESESSID**
4. Go back to the **Dashboard** tab
5. Tap **Check for Sales** to sync your listings

### Step 4: Monitor Your Sales

- The app shows all your active listings on the Dashboard
- Tap **Check for Sales** periodically to sync and detect changes
- When an item disappears from your listings, it moves to **Pending Sales**
- Confirm or dismiss pending items as actual sales
- View your earnings and sales history in the **Sales** tab

## How It Works

1. The app queries the PoE2 trade API using your search URL to find all your listed items
2. Each sync fetches current prices and item data
3. When an item is no longer listed (sold or relisted), it's flagged as a potential sale
4. You confirm or dismiss these to build your earnings history
5. The app tracks income by currency type and shows totals over time

## Important Notes

- **POESESSID expires** — you'll need to refresh it periodically by logging in to pathofexile.com
- **No background monitoring** — tap "Check for Sales" manually to sync (background polling is not reliable on Android)
- **Rate limits** — the app waits between API calls to avoid hitting rate limits
- **League specific** — the app reads the league from your trade URL. When a new league starts, paste a new trade URL in Settings. The league list is read from the PoE2 trade API.

## Tech Stack

- React Native (Expo SDK 58)
- TypeScript
- SQLite (local database)
- Zustand (state management)
- PoE2 Trade API

## License

MIT
