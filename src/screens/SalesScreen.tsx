import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../stores/appStore';
import { SaleCard } from '../components/SaleCard';
import { Theme } from '../theme';

type FilterType = 'all' | '24h' | '7d';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All Time' },
  { key: '24h', label: '24 Hours' },
  { key: '7d', label: '7 Days' },
];

export function SalesScreen() {
  const { recentSales, refreshData } = useAppStore();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');

  const onRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setIsRefreshing(false);
  };

  const getFilteredSales = () => {
    const now = new Date();

    switch (filter) {
      case '24h':
        return recentSales.filter((sale) => {
          const saleDate = new Date(sale.sold_at);
          const hoursDiff = (now.getTime() - saleDate.getTime()) / (1000 * 60 * 60);
          return hoursDiff <= 24;
        });
      case '7d':
        return recentSales.filter((sale) => {
          const saleDate = new Date(sale.sold_at);
          const daysDiff = (now.getTime() - saleDate.getTime()) / (1000 * 60 * 60 * 24);
          return daysDiff <= 7;
        });
      default:
        return recentSales;
    }
  };

  const filteredSales = getFilteredSales();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sales History</Text>
        <Text style={styles.count}>{filteredSales.length} sales</Text>
      </View>

      <View style={styles.filterContainer}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterButton, filter === f.key && styles.filterActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.7}
          >
            {filter === f.key && <View style={styles.filterIndicator} />}
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredSales}
        keyExtractor={(item) => item.id?.toString() || ''}
        renderItem={({ item }) => <SaleCard sale={item} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={Theme.colors.primary}
            colors={[Theme.colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons name="receipt-outline" size={40} color={Theme.colors.textDim} />
            </View>
            <Text style={styles.emptyTitle}>No Sales Found</Text>
            <Text style={styles.emptySubtitle}>
              Sales will appear here when items are sold
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Theme.spacing.lg,
    paddingBottom: Theme.spacing.sm,
  },
  title: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.heavy as any,
    color: Theme.colors.text,
    letterSpacing: 0.5,
  },
  count: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textSecondary,
    backgroundColor: Theme.colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    gap: Theme.spacing.sm,
  },
  filterButton: {
    flex: 1,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: Theme.colors.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
    position: 'relative',
  },
  filterActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primaryLight,
  },
  filterIndicator: {
    position: 'absolute',
    top: -1,
    left: '25%',
    right: '25%',
    height: 2,
    backgroundColor: Theme.colors.primaryLight,
    borderRadius: 1,
  },
  filterText: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.medium as any,
  },
  filterTextActive: {
    color: Theme.colors.background,
    fontWeight: Theme.fontWeight.bold as any,
  },
  listContent: {
    padding: Theme.spacing.lg,
    paddingTop: 0,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  emptyTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.semibold as any,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.xs,
  },
  emptySubtitle: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textDim,
  },
});
