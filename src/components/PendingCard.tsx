import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme, getCurrencyColor, formatRelativeTime } from '../theme';
import { CurrencyIcon } from './CurrencyIcon';
import { Sale } from '../database/salesDb';

interface PendingCardProps {
  sale: Sale;
  onConfirm: (id: number) => void;
  onDismiss: (id: number) => void;
}

export function PendingCard({ sale, onConfirm, onDismiss }: PendingCardProps) {
  const currencyColor = getCurrencyColor(sale.price_currency);

  return (
    <View style={styles.container}>
      <View style={[styles.indicator, { backgroundColor: Theme.colors.warningLight }]} />
      <View style={styles.iconWrap}>
        <View style={styles.questionCircle}>
          <Ionicons name="help" size={14} color={Theme.colors.warningLight} />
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
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={() => onConfirm(sale.id!)}
          activeOpacity={0.7}
        >
          <Ionicons name="checkmark" size={16} color={Theme.colors.background} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.dismissButton}
          onPress={() => onDismiss(sale.id!)}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={16} color={Theme.colors.textSecondary} />
        </TouchableOpacity>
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
    paddingVertical: 12,
    paddingLeft: 0,
    paddingRight: 12,
    marginBottom: Theme.spacing.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: `${Theme.colors.warning}40`,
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
  questionCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${Theme.colors.warning}25`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: `${Theme.colors.warning}50`,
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
    marginRight: 10,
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
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  confirmButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Theme.colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Theme.colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
});
