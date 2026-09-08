import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { BACKGROUND_TASK_NAME, STORAGE_KEYS } from '../utils/constants';
import { getSetting } from '../database/salesDb';
import { ListingTracker } from './listingTracker';
import { sendSaleNotification, sendBulkSaleNotification, sendErrorNotification } from './notifications';
import * as SecureStore from 'expo-secure-store';
import { parseTradeUrl } from './poe2TradeApi';

let isTaskRunning = false;

async function getSearchQuery(): Promise<any> {
  const tradeUrl = await getSetting('trade_url');
  if (!tradeUrl) return null;
  const parsed = parseTradeUrl(tradeUrl);
  return parsed?.query || null;
}

TaskManager.defineTask(BACKGROUND_TASK_NAME, async () => {
  if (isTaskRunning) {
    return BackgroundFetch.BackgroundFetchResult.NoData;
  }

  isTaskRunning = true;

  try {
    const poesessid = await SecureStore.getItemAsync(STORAGE_KEYS.POESESSID);
    const league = await getSetting(STORAGE_KEYS.LEAGUE) || 'Forbidden Rites';
    const searchQuery = await getSearchQuery();

    if (!poesessid || !searchQuery) {
      return BackgroundFetch.BackgroundFetchResult.NoData;
    }

    const tracker = new ListingTracker(poesessid, league, '', searchQuery);
    const result = await tracker.syncListings();

    if (result.pendingItems.length > 0) {
      if (result.pendingItems.length === 1) {
        await sendSaleNotification(result.pendingItems[0]);
      } else {
        await sendBulkSaleNotification(result.pendingItems.length);
      }
    }

    return result.pendingItems.length > 0
      ? BackgroundFetch.BackgroundFetchResult.NewData
      : BackgroundFetch.BackgroundFetchResult.NoData;
  } catch (error) {
    console.error('Background task error:', error);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  } finally {
    isTaskRunning = false;
  }
});

export async function registerBackgroundTask(): Promise<boolean> {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_TASK_NAME);
    
    if (isRegistered) return true;

    await BackgroundFetch.registerTaskAsync(BACKGROUND_TASK_NAME, {
      minimumInterval: 5 * 60,
      stopOnTerminate: false,
      startOnBoot: true,
    });

    return true;
  } catch (error) {
    console.error('Failed to register background task:', error);
    return false;
  }
}

export async function unregisterBackgroundTask(): Promise<boolean> {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_TASK_NAME);
    if (isRegistered) {
      await BackgroundFetch.unregisterTaskAsync(BACKGROUND_TASK_NAME);
    }
    return true;
  } catch (error) {
    console.error('Failed to unregister background task:', error);
    return false;
  }
}

export async function runManualPoll(): Promise<{ pending: number; errors: string[] }> {
  if (isTaskRunning) {
    return { pending: 0, errors: ['Poll already in progress'] };
  }

  isTaskRunning = true;

  try {
    const poesessid = await SecureStore.getItemAsync(STORAGE_KEYS.POESESSID);
    const league = await getSetting(STORAGE_KEYS.LEAGUE) || 'Forbidden Rites';
    const searchQuery = await getSearchQuery();

    if (!poesessid) {
      return { pending: 0, errors: ['No POESESSID configured'] };
    }

    if (!searchQuery) {
      return { pending: 0, errors: ['No trade URL configured. Go to Settings and paste your trade search URL.'] };
    }

    const tracker = new ListingTracker(poesessid, league, '', searchQuery);
    const result = await tracker.syncListings();

    if (result.pendingItems.length > 0) {
      if (result.pendingItems.length === 1) {
        await sendSaleNotification(result.pendingItems[0]);
      } else {
        await sendBulkSaleNotification(result.pendingItems.length);
      }
    }

    return {
      pending: result.pendingItems.length,
      errors: result.errors,
    };
  } catch (error) {
    return { pending: 0, errors: [`Poll failed: ${error}`] };
  } finally {
    isTaskRunning = false;
  }
}

export async function getBackgroundTaskStatus(): Promise<boolean> {
  try {
    return await TaskManager.isTaskRegisteredAsync(BACKGROUND_TASK_NAME);
  } catch {
    return false;
  }
}
