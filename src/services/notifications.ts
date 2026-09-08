import { Alert, Vibration, Platform } from 'react-native';
import { Sale } from '../database/salesDb';

export async function requestNotificationPermissions(): Promise<boolean> {
  return true;
}

export function configureNotificationHandler(): void {
  // No-op: using Alert + Vibration instead of expo-notifications
}

export async function sendSaleNotification(sale: Sale): Promise<void> {
  Vibration.vibrate(500);
  Alert.alert(
    'Item Sold!',
    `${sale.item_name} sold for ${sale.price_amount} ${sale.price_currency}`,
    [{ text: 'OK' }]
  );
}

export async function sendBulkSaleNotification(salesCount: number): Promise<void> {
  Vibration.vibrate([0, 250, 250, 250]);
  Alert.alert(
    `${salesCount} Item(s) Sold!`,
    'Check your sales history for details',
    [{ text: 'OK' }]
  );
}

export async function sendErrorNotification(error: string): Promise<void> {
  Vibration.vibrate(100);
  Alert.alert('Trade Monitor Error', error, [{ text: 'OK' }]);
}

export function addNotificationListener(
  handler: (notification: any) => void
): { remove: () => void } {
  return { remove: () => {} };
}

export function addResponseListener(
  handler: (response: any) => void
): { remove: () => void } {
  return { remove: () => {} };
}
