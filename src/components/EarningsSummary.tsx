import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme, getCurrencyColor } from '../theme';
import { CurrencyIcon } from './CurrencyIcon';

interface EarningsSummaryProps {
  earnings: { currency: string; total: number }[];
  salesCount24h: number;
}

export function EarningsSummary({ earnings, salesCount24h }: EarningsSummaryProps) {
  const totalItems = earnings.reduce((sum, e) => sum + e.total, 0);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.titleRow}>
          <View style={styles.walletIcon}>
            <Ionicons name="wallet" size={18} color={Theme.colors.primary} />
          </View>
          <Text style={styles.title}>Earnings</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{earnings.length}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{salesCount24h}</Text>
          <Text style={styles.statLabel}>Last 24h</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalItems.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>

      <View style={styles.earningsList}>
        {earnings.length === 0 ? (
          <View style={styles.emptyRow}>
            <Ionicons name="wallet-outline" size={24} color={Theme.colors.textDim} />
            <Text style={styles.emptyText}>No earnings yet</Text>
          </View>
        ) : (
          earnings.slice(0, 5).map((item, index) => {
            const color = getCurrencyColor(item.currency);
            return (
              <View key={index} style={styles.earningRow}>
                <CurrencyIcon currency={item.currency} size={28} />
                <Text style={styles.currencyName}>{item.currency}</Text>
                <View style={styles.earningSpacer} />
                <Text style={[styles.earningTotal, { color }]}>{item.total.toLocaleString()}</Text>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Theme.colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: Theme.colors.primaryDark,
  },
  title: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold as any,
    color: Theme.colors.text,
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: Theme.colors.primary,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  badgeText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.bold as any,
    color: Theme.colors.background,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.backgroundLight,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.heavy as any,
    color: Theme.colors.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Theme.colors.surfaceBorder,
  },
  earningsList: {
    gap: 2,
  },
  earningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.sm,
    gap: 10,
  },
  currencyName: {
    fontSize: Theme.fontSize.md,
    color: Theme.colors.textSecondary,
    textTransform: 'capitalize',
    letterSpacing: 0.5,
    flex: 1,
  },
  earningSpacer: {
    width: 8,
  },
  earningTotal: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold as any,
  },
  emptyRow: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
    gap: 8,
  },
  emptyText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textDim,
    fontStyle: 'italic',
  },
});
