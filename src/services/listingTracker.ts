import { POE2TradeApi, TradeSearchResult } from './poe2TradeApi';
import {
  saveListing,
  getListings,
  removeListing,
  addSale,
  recordPricePoint,
  Listing,
  Sale,
} from '../database/salesDb';

export interface TrackingResult {
  pendingItems: Sale[];
  newListings: Listing[];
  errors: string[];
}

export class ListingTracker {
  private api: POE2TradeApi;
  private league: string;
  private accountName: string;

  constructor(poesessid: string, league: string, accountName: string, searchQuery?: any) {
    this.api = new POE2TradeApi(poesessid, league, searchQuery);
    this.league = league;
    this.accountName = accountName;
  }

  async syncListings(): Promise<TrackingResult> {
    const result: TrackingResult = {
      pendingItems: [],
      newListings: [],
      errors: [],
    };

    try {
      console.log('Syncing listings for league:', this.league);
      const searchResponse = await this.api.search();
      console.log('Found', searchResponse.result?.length || 0, 'listings from your trade search');

      if (!searchResponse.result || searchResponse.result.length === 0) {
        const existingListings = await getListings(this.league);
        for (const listing of existingListings) {
          await this.markAsRemoved(listing, result);
        }
        return result;
      }

      const existingListings = await getListings(this.league);
      const existingIds = new Set(existingListings.map(l => l.id));
      const currentIds = new Set(searchResponse.result);

      // Mark removed items
      for (const listing of existingListings) {
        if (!currentIds.has(listing.id)) {
          await this.markAsRemoved(listing, result);
        }
      }

      // Fetch current data for all items to detect price changes
      console.log('Fetching', searchResponse.result.length, 'items...');
      const fetchedItems = await this.api.fetchListings(searchResponse.result, searchResponse.id);
      console.log('Fetched', fetchedItems.length, 'items');
      for (const apiError of this.api.lastErrors) {
        if (!result.errors.includes(apiError)) result.errors.push(apiError);
      }
      
      // Log first item's full structure for debugging
      if (fetchedItems.length > 0) {
        console.log('=== ITEM DATA STRUCTURE ===');
        console.log(JSON.stringify(fetchedItems[0].item, null, 2));
        console.log('=== END STRUCTURE ===');
      }
      const fetchedMap = new Map(fetchedItems.map(item => [item.id, item]));

      // Update existing listings and detect price changes
      for (const listing of existingListings) {
        if (currentIds.has(listing.id)) {
          const fetched = fetchedMap.get(listing.id);
          if (fetched && fetched.listing?.price) {
            const newPrice = fetched.listing.price.amount;
            const newCurrency = fetched.listing.price.currency;

            if (newPrice !== listing.price_amount || newCurrency !== listing.price_currency) {
              await recordPricePoint(listing.id, newPrice, newCurrency);
            }
            
            await saveListing({
              ...listing,
              price_amount: newPrice,
              price_currency: newCurrency,
              icon: fetched.item.icon || listing.icon,
              stats: JSON.stringify(fetched.item),
              last_seen: new Date().toISOString(),
            });
          } else {
            await saveListing({
              ...listing,
              last_seen: new Date().toISOString(),
            });
          }
        }
      }

      // Add new listings
      for (const item of fetchedItems) {
        if (!existingIds.has(item.id) && item.listing?.price) {
          const itemName = item.item.name || item.item.type || 'Unknown Item';
          const listing: Listing = {
            id: item.id,
            item_name: itemName,
            item_type: item.item.type,
            icon: item.item.icon,
            stats: JSON.stringify(item.item),
            price_amount: item.listing.price.amount,
            price_currency: item.listing.price.currency,
            first_seen: new Date().toISOString(),
            last_seen: new Date().toISOString(),
            league: this.league,
            seller_account: item.listing.account?.name,
          };
          
          await saveListing(listing);
          await recordPricePoint(listing.id, listing.price_amount, listing.price_currency, listing.first_seen);
          result.newListings.push(listing);
        }
      }

      console.log('Tracking', existingListings.length + result.newListings.length - result.pendingItems.length, 'items');
    } catch (error) {
      result.errors.push(`Sync failed: ${error}`);
    }

    return result;
  }

  private async markAsRemoved(listing: Listing, result: TrackingResult): Promise<void> {
    const sale: Omit<Sale, 'id'> = {
      item_name: listing.item_name,
      item_type: listing.item_type,
      price_amount: listing.price_amount,
      price_currency: listing.price_currency,
      sold_at: new Date().toISOString(),
      league: listing.league,
      listing_id: listing.id,
      status: 'pending',
    };

    await addSale(sale);
    await removeListing(listing.id);
    
    result.pendingItems.push({
      ...sale,
      id: Date.now(),
    });
  }

  setSearchQuery(query: any): void {
    this.api.setSearchQuery(query);
  }

  getLeague(): string {
    return this.league;
  }

  setLeague(league: string): void {
    this.league = league;
    this.api.setLeague(league);
  }
}

export const createListingTracker = (poesessid: string, league: string, accountName: string, searchQuery?: any) => {
  return new ListingTracker(poesessid, league, accountName, searchQuery);
};
