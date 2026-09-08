import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme, getCurrencyColor, formatRelativeTime } from '../theme';
import { CurrencyIcon } from './CurrencyIcon';
import { Sale } from '../database/salesDb';

interface SaleCardProps {
  sale: Sale;
  compact?: boolean;
}

export function SaleCard({ sale, compact }: SaleCardProps) {
  const currencyColor = getCurrencyColor(sale.price_currency);

  return (
    <View style={styles.container}>
      <View style={[styles.indicator, { backgroundColor: currencyColor }]} />
      <View style={styles.iconWrap}>
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={14} color={Theme.colors.successLight} />
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.itemName} numberOfLines={1}>{sale.item_name}</Text>
        <Text style={styles.time}>{formatRelativeTime(sale.sold_at)}</Text>
      </View>
      <View style={styles.priceBlock}>
        <View style={styles.priceRow}>
          <CurrencyIcon currency={sale.price_currency} size={20} />
          <Text style={[styles.price, { color: currencyColor }]}>{sale.price_amount}</Text>
        </View>
        <Text style={styles.currency}>{sale.price_currency}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    paddingVertical: 14,
    paddingLeft: 0,
    paddingRight: 14,
    marginBottom: Theme.spacing.sm,
    overflow: 'hidden',
  },
  indicator: {
    width: 3,
    height: '100%',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  iconWrap: {
    marginLeft: 12,
    marginRight: 10,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${Theme.colors.success}25`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: `${Theme.colors.success}50`,
  },
  content: {
    flex: 1,
  },
  itemName: {
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semibold as any,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  time: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textMuted,
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  price: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold as any,
  },
  currency: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
});
