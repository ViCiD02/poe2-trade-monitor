import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Animated,
  Linking,
  TextInput,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../stores/appStore';
import { EarningsSummary } from '../components/EarningsSummary';
import { SaleCard } from '../components/SaleCard';
import { PendingCard } from '../components/PendingCard';
import { ListingItem } from '../components/ListingItem';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { runManualPoll, getBackgroundTaskStatus } from '../services/backgroundPolling';
import { confirmSale, dismissSale } from '../database/salesDb';
import { Theme } from '../theme';
import { Listing } from '../database/salesDb';

type SortType = 'newest' | 'oldest' | 'price-high' | 'price-low';

const SORT_OPTIONS: { key: SortType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'newest', label: 'Newest', icon: 'arrow-down' },
  { key: 'oldest', label: 'Oldest', icon: 'arrow-up' },
  { key: 'price-high', label: 'Price ↓', icon: 'trending-down' },
  { key: 'price-low', label: 'Price ↑', icon: 'trending-up' },
];

export function DashboardScreen() {
  const {
    poesessid,
    league,
    pendingSales,
    recentSales,
    activeListings,
    availableLeagues,
    totalEarnings,
    salesCount24h,
    isPolling,
    refreshData,
    setPolling,
    setError,
  } = useAppStore();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [backgroundActive, setBackgroundActive] = useState(false);
  const [sortBy, setSortBy] = useState<SortType>('newest');
  const [showAllListings, setShowAllListings] = useState(false);
  const [donationPrompted, setDonationPrompted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    checkBackgroundStatus();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const checkBackgroundStatus = async () => {
    const status = await getBackgroundTaskStatus();
    setBackgroundActive(status);
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await refreshData();
    setIsRefreshing(false);
  };

  const handleManualPoll = async () => {
    if (!poesessid) {
      Alert.alert(
        'Configuration Required',
        'Please set your POESESSID in Settings first.',
        [{ text: 'OK' }]
      );
      return;
    }

    setPolling(true);
    try {
      const result = await runManualPoll();
      setLastSynced(new Date());
      if (result.pending > 0) {
        Alert.alert(
          'Items Removed',
          `${result.pending} item(s) disappeared from your listings. Was this a sale?`,
          [{ text: 'OK' }]
        );
      } else if (result.errors.length > 0) {
        Alert.alert('Error', result.errors[0]);
      } else {
        Alert.alert('No Changes', 'All items are still listed.');
      }
      await refreshData();
    } catch (error) {
      setError(`Poll failed: ${error}`);
    } finally {
      setPolling(false);
    }
  };

  const handleConfirmSale = async (id: number) => {
    await confirmSale(id);
    await refreshData();
    
    if (!donationPrompted) {
      setDonationPrompted(true);
      Alert.alert(
        'Sale Confirmed!',
        'This app helped you track a sale. If you find it useful, consider supporting the developer!',
        [
          { text: 'Maybe Later', style: 'cancel' },
          { text: 'Support', onPress: () => Linking.openURL('https://www.paypal.com/ncp/payment/KM8M5S9GQ3F3C') },
        ]
      );
    } else {
      Alert.alert('Confirmed', 'Sale confirmed and added to earnings.');
    }
  };

  const handleDismissSale = async (id: number) => {
    await dismissSale(id);
    await refreshData();
  };

  const filteredListings = useMemo(() => {
    if (!searchQuery.trim()) return activeListings;
    const query = searchQuery.toLowerCase();
    return activeListings.filter(
      (l) =>
        l.item_name.toLowerCase().includes(query) ||
        (l.item_type && l.item_type.toLowerCase().includes(query))
    );
  }, [activeListings, searchQuery]);

  const sortedListings = useMemo(() => {
    const sorted = [...filteredListings];
    switch (sortBy) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.first_seen).getTime() - new Date(a.first_seen).getTime());
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.first_seen).getTime() - new Date(b.first_seen).getTime());
      case 'price-high':
        return sorted.sort((a, b) => b.price_amount - a.price_amount);
      case 'price-low':
        return sorted.sort((a, b) => a.price_amount - b.price_amount);
      default:
        return sorted;
    }
  }, [filteredListings, sortBy]);

  const totalListingsValue = useMemo(() => {
    return activeListings.reduce((sum, l) => {
      if (l.price_currency === 'chaos') return sum + l.price_amount / 100;
      return sum + l.price_amount;
    }, 0);
  }, [activeListings]);

  const displayListings = showAllListings ? sortedListings : sortedListings.slice(0, 10);

  const formatLastSynced = () => {
    if (!lastSynced) return null;
    const now = new Date();
    const diffMs = now.getTime() - lastSynced.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    return `${diffHours}h ${diffMins % 60}m ago`;
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={Theme.colors.primary}
          colors={[Theme.colors.primary]}
        />
      }
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.titleRow}>
              <Image source={require('../../assets/icon.png')} style={styles.logoIcon} />
              <Text style={styles.title}>Trade Monitor</Text>
            </View>
            <Text style={styles.league}>{league}</Text>
          </View>
          <View style={[styles.statusPill, backgroundActive ? styles.statusActive : styles.statusInactive]}>
            <View style={[styles.statusDot, backgroundActive ? styles.dotActive : styles.dotInactive]} />
            <Text style={[styles.statusText, backgroundActive ? styles.textActive : styles.textInactive]}>
              {backgroundActive ? 'LIVE' : 'OFF'}
            </Text>
          </View>
        </View>

        {!poesessid && (
          <View style={styles.warningCard}>
            <View style={styles.warningIcon}>
              <Ionicons name="alert-circle" size={20} color={Theme.colors.warningLight} />
            </View>
            <Text style={styles.warningText}>
              Configure your POESESSID in Settings to start monitoring
            </Text>
          </View>
        )}

        {poesessid && availableLeagues.length > 0 && !availableLeagues.includes(league) && (
          <View style={styles.warningCard}>
            <View style={styles.warningIcon}>
              <Ionicons name="alert-circle" size={20} color={Theme.colors.warningLight} />
            </View>
            <Text style={styles.warningText}>
              The league "{league}" is not in the current league list. Paste a new trade URL in Settings.
            </Text>
          </View>
        )}

        <EarningsSummary earnings={totalEarnings} salesCount24h={salesCount24h} />

        <View style={styles.actionSection}>
          <TouchableOpacity
            style={[styles.checkButton, isPolling && styles.checkButtonDisabled]}
            onPress={handleManualPoll}
            disabled={isPolling}
            activeOpacity={0.7}
          >
            <Ionicons name={isPolling ? 'hourglass' : 'search'} size={18} color={Theme.colors.background} />
            <Text style={styles.checkButtonText}>
              {isPolling ? 'Checking...' : 'Check for Sales'}
            </Text>
          </TouchableOpacity>
          {lastSynced && (
            <Text style={styles.lastSyncedText}>Last synced: {formatLastSynced()}</Text>
          )}
        </View>

        {pendingSales.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="help-circle" size={14} color={Theme.colors.warningLight} />
                <Text style={[styles.sectionTitle, { color: Theme.colors.warningLight }]}>Needs Confirmation</Text>
              </View>
              <View style={[styles.countBadge, { backgroundColor: `${Theme.colors.warning}20`, borderColor: `${Theme.colors.warning}40` }]}>
                <Text style={[styles.countText, { color: Theme.colors.warningLight }]}>{pendingSales.length}</Text>
              </View>
            </View>
            {pendingSales.map((sale) => (
              <PendingCard
                key={sale.id}
                sale={sale}
                onConfirm={handleConfirmSale}
                onDismiss={handleDismissSale}
              />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="pricetag" size={14} color={Theme.colors.primary} />
              <Text style={styles.sectionTitle}>Active Listings</Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{activeListings.length}</Text>
            </View>
          </View>

          {activeListings.length > 0 && (
            <>
              <View style={styles.searchRow}>
                <View style={styles.searchInputContainer}>
                  <Ionicons name="search" size={16} color={Theme.colors.textDim} />
                  <TextInput
                    style={styles.searchInput}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Search items..."
                    placeholderTextColor={Theme.colors.textDim}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
                      <Ionicons name="close-circle" size={16} color={Theme.colors.textDim} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <View style={styles.valueRow}>
                <Ionicons name="wallet" size={14} color={Theme.colors.primary} />
                <Text style={styles.valueText}>
                  Total Value: ~{totalListingsValue.toFixed(1)} divine
                </Text>
              </View>

              <View style={styles.sortContainer}>
                {SORT_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.key}
                    style={[styles.sortButton, sortBy === option.key && styles.sortButtonActive]}
                    onPress={() => setSortBy(option.key)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={option.icon}
                      size={12}
                      color={sortBy === option.key ? Theme.colors.background : Theme.colors.textSecondary}
                    />
                    <Text style={[styles.sortText, sortBy === option.key && styles.sortTextActive]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {activeListings.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No active listings</Text>
            </View>
          ) : (
            <>
              {searchQuery && sortedListings.length === 0 && (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyText}>No items match "{searchQuery}"</Text>
                </View>
              )}
              {displayListings.map((listing) => (
                <ListingItem
                  key={listing.id}
                  listing={listing}
                  onPress={() => setSelectedListing(listing)}
                />
              ))}
              {sortedListings.length > 10 && (
                <TouchableOpacity
                  style={styles.viewAllButton}
                  onPress={() => setShowAllListings(!showAllListings)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.viewAllText}>
                    {showAllListings ? 'Show Less' : `View All (${sortedListings.length})`}
                  </Text>
                  <Ionicons
                    name={showAllListings ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={Theme.colors.primary}
                  />
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="receipt" size={14} color={Theme.colors.primary} />
              <Text style={styles.sectionTitle}>Confirmed Sales</Text>
            </View>
          </View>
          {recentSales.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No confirmed sales yet</Text>
            </View>
          ) : (
            recentSales.slice(0, 5).map((sale) => (
              <SaleCard key={sale.id} sale={sale} />
            ))
          )}
        </View>
      </Animated.View>

      <ItemDetailModal
        visible={selectedListing !== null}
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    padding: Theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Theme.spacing.xl,
  },
  headerLeft: {},
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  title: {
    fontSize: Theme.fontSize.hero,
    fontWeight: Theme.fontWeight.heavy as any,
    color: Theme.colors.primary,
    letterSpacing: 1,
  },
  league: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textSecondary,
    marginTop: 4,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
  },
  statusActive: {
    backgroundColor: 'rgba(91, 140, 90, 0.2)',
    borderWidth: 1,
    borderColor: Theme.colors.success,
  },
  statusInactive: {
    backgroundColor: 'rgba(155, 59, 59, 0.2)',
    borderWidth: 1,
    borderColor: Theme.colors.error,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  dotActive: {
    backgroundColor: Theme.colors.successLight,
  },
  dotInactive: {
    backgroundColor: Theme.colors.errorLight,
  },
  statusText: {
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.bold as any,
    letterSpacing: 1,
  },
  textActive: {
    color: Theme.colors.successLight,
  },
  textInactive: {
    color: Theme.colors.errorLight,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Theme.colors.warning,
  },
  warningIcon: {
    marginRight: 10,
  },
  warningText: {
    flex: 1,
    color: Theme.colors.warningLight,
    fontSize: Theme.fontSize.sm,
    lineHeight: 18,
  },
  actionSection: {
    marginBottom: Theme.spacing.xl,
  },
  checkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.colors.primary,
    paddingVertical: 14,
    borderRadius: Theme.borderRadius.md,
    gap: 8,
    borderWidth: 1,
    borderColor: Theme.colors.primaryLight,
  },
  checkButtonDisabled: {
    backgroundColor: Theme.colors.surfaceLight,
    borderColor: Theme.colors.surfaceBorder,
  },
  checkButtonText: {
    color: Theme.colors.background,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold as any,
    letterSpacing: 0.5,
  },
  lastSyncedText: {
    textAlign: 'center',
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textDim,
    marginTop: Theme.spacing.sm,
  },
  section: {
    marginBottom: Theme.spacing.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold as any,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  countBadge: {
    backgroundColor: Theme.colors.surfaceLight,
    borderRadius: 12,
    minWidth: 28,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  countText: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.fontWeight.semibold as any,
  },
  searchRow: {
    marginBottom: Theme.spacing.md,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.sm,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  searchInput: {
    flex: 1,
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.text,
    padding: 0,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Theme.spacing.md,
    paddingHorizontal: 4,
  },
  valueText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.primaryLight,
    fontWeight: Theme.fontWeight.medium as any,
  },
  sortContainer: {
    flexDirection: 'row',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.md,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  sortButtonActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primaryLight,
  },
  sortText: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textSecondary,
    fontWeight: Theme.fontWeight.medium as any,
  },
  sortTextActive: {
    color: Theme.colors.background,
    fontWeight: Theme.fontWeight.bold as any,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 12,
    marginTop: Theme.spacing.sm,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  viewAllText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.primary,
    fontWeight: Theme.fontWeight.semibold as any,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xxl,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
    borderStyle: 'dashed',
  },
  emptyText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textDim,
    fontStyle: 'italic',
  },
});
