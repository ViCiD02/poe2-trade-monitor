import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme, getCurrencyColor } from '../theme';
import { CurrencyIcon } from './CurrencyIcon';
import { Listing, getPriceHistory, PricePoint } from '../database/salesDb';

interface Props {
  visible: boolean;
  listing: Listing | null;
  onClose: () => void;
}

interface ItemStats {
  name: string;
  typeLine: string;
  baseType: string;
  rarity: string;
  ilvl: number;
  properties: { name: string; values: [string, number][]; displayMode: number }[];
  implicitMods?: any[];
  explicitMods?: any[];
  fracturedMods?: any[];
  craftedMods?: any[];
  runeMods?: any[];
  enchantMods?: any[];
  flavourText: string[];
  frameType: number;
  stackSize: number;
  sockets: { group: number; type: string }[];
}

const RARITY_COLORS: Record<string, string> = {
  Normal: '#c8c8c8',
  Magic: '#8888ff',
  Rare: '#ffff77',
  Unique: '#af6025',
};

function parseModText(text: string): string {
  if (!text) return '';
  let result = text;
  result = result.replace(/\[[^\]]*?\|([^\]]+?)\]/g, '$1');
  result = result.replace(/\[[^\]]+?\]/g, '');
  result = result.replace(/#/g, '');
  result = result.replace(/\s+/g, ' ').trim();
  return result;
}

function getModText(mod: any): string {
  if (typeof mod === 'string') return parseModText(mod);
  if (mod && mod.description) return parseModText(mod.description);
  if (mod && mod.mods && mod.mods.length > 0) {
    return mod.mods.map((m: any) => m.name || '').filter(Boolean).join(', ');
  }
  return '';
}

function getModTier(mod: any): string | null {
  if (typeof mod === 'string') return null;
  if (mod && mod.mods && mod.mods.length > 0) {
    const tier = mod.mods[0].tier;
    if (tier) return tier;
  }
  return null;
}

export function ItemDetailModal({ visible, listing, onClose }: Props) {
  const [history, setHistory] = useState<PricePoint[]>([]);
  const listingId = listing?.id;
  const listingPrice = listing?.price_amount;

  useEffect(() => {
    if (!visible || !listingId) {
      setHistory([]);
      return;
    }
    let active = true;
    getPriceHistory(listingId, 20)
      .then((points) => {
        if (active) setHistory(points);
      })
      .catch(() => {
        if (active) setHistory([]);
      });
    return () => {
      active = false;
    };
  }, [visible, listingId, listingPrice]);

  if (!listing) return null;

  let stats: ItemStats | null = null;
  if (listing.stats) {
    try {
      stats = JSON.parse(listing.stats);
    } catch (e) {}
  }

  const currencyColor = getCurrencyColor(listing.price_currency);
  const rarityColor = stats ? RARITY_COLORS[stats.rarity] || Theme.colors.text : Theme.colors.text;

  const renderMod = (mod: any, index: number, color: string) => {
    const text = getModText(mod);
    const tier = getModTier(mod);
    if (!text) return null;
    return (
      <View key={index} style={styles.poeModRow}>
        {tier ? (
          <Text style={[styles.modTier, { color: Theme.colors.warningLight, backgroundColor: `${Theme.colors.warning}20` }]}>{tier}</Text>
        ) : null}
        <Text style={[styles.poeModText, { color }]}>{text}</Text>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>{listing.item_name}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton} activeOpacity={0.7}>
            <Ionicons name="close" size={24} color={Theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.itemCard}>
            {listing.icon && (
              <Image source={{ uri: listing.icon }} style={styles.itemImage} />
            )}
            
            <Text style={[styles.itemName, { color: rarityColor }]} numberOfLines={2}>
              {listing.item_name}
            </Text>
            
            {stats && (
              <Text style={styles.itemType}>{stats.typeLine || stats.baseType}</Text>
            )}

            {stats && stats.rarity && (
              <Text style={[styles.rarity, { color: rarityColor }]}>
                {stats.rarity}
              </Text>
            )}

            {stats && stats.ilvl > 0 && (
              <Text style={styles.ilvl}>Item Level: {stats.ilvl}</Text>
            )}

            <View style={styles.priceSection}>
              <CurrencyIcon currency={listing.price_currency} size={24} />
              <Text style={[styles.price, { color: currencyColor }]}>
                {listing.price_amount}
              </Text>
              <Text style={styles.currency}>{listing.price_currency}</Text>
            </View>
          </View>

          {history.length >= 2 && (() => {
            const first = history[0];
            const last = history[history.length - 1];
            const sameCurrency = history.every((p) => p.price_currency === last.price_currency);
            const amounts = history.map((p) => p.price_amount);
            const min = Math.min(...amounts);
            const max = Math.max(...amounts);
            const change = last.price_amount - first.price_amount;
            const barColor = getCurrencyColor(last.price_currency);

            return (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Price History</Text>
                <View style={styles.modDivider} />

                {sameCurrency && (
                  <View style={styles.historyChart}>
                    {history.map((point, index) => {
                      const ratio = max === min ? 0.5 : (point.price_amount - min) / (max - min);
                      return (
                        <View key={index} style={styles.historyBarWrap}>
                          <View
                            style={[
                              styles.historyBar,
                              { height: 8 + ratio * 52, backgroundColor: barColor },
                            ]}
                          />
                        </View>
                      );
                    })}
                  </View>
                )}

                <View style={styles.historyLegend}>
                  <Text style={styles.historyText}>
                    First: {first.price_amount} {first.price_currency}
                  </Text>
                  <Text style={styles.historyText}>
                    Now: {last.price_amount} {last.price_currency}
                  </Text>
                </View>

                <Text style={[styles.historyChange, { color: change < 0 ? Theme.colors.successLight : change > 0 ? Theme.colors.errorLight : Theme.colors.textSecondary }]}>
                  {change === 0
                    ? 'The price did not change.'
                    : `${change > 0 ? 'Up' : 'Down'} by ${Math.abs(change).toFixed(1)} ${last.price_currency}`}
                  {sameCurrency ? ` (${history.length} records)` : ' (currency changed)'}
                </Text>
              </View>
            );
          })()}

          {stats && stats.properties && stats.properties.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Properties</Text>
              <View style={styles.modDivider} />
              {stats.properties.map((prop, i) => {
                const val = prop.values.map(v => v[0]).join(' ');
                if (!val) return null;
                return (
                  <View key={i} style={styles.propRow}>
                    <Text style={styles.propName}>{prop.name}</Text>
                    <Text style={styles.propValue}>{val}</Text>
                  </View>
                );
              })}
            </View>
          )}

          {stats && stats.enchantMods && stats.enchantMods.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Enchant</Text>
              <View style={styles.modDivider} />
              {stats.enchantMods.map((mod, i) => renderMod(mod, i, Theme.colors.exalted))}
            </View>
          )}

          {stats && stats.implicitMods && stats.implicitMods.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Implicit</Text>
              <View style={styles.modDivider} />
              {stats.implicitMods.map((mod, i) => renderMod(mod, i, Theme.colors.primaryLight))}
            </View>
          )}

          {stats && stats.fracturedMods && stats.fracturedMods.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Fractured</Text>
              <View style={styles.modDivider} />
              {stats.fracturedMods.map((mod, i) => renderMod(mod, i, '#d4af37'))}
            </View>
          )}

          {stats && stats.craftedMods && stats.craftedMods.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Crafted</Text>
              <View style={styles.modDivider} />
              {stats.craftedMods.map((mod, i) => renderMod(mod, i, '#ffffff'))}
            </View>
          )}

          {stats && stats.explicitMods && stats.explicitMods.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Explicit</Text>
              <View style={styles.modDivider} />
              {stats.explicitMods.map((mod, i) => renderMod(mod, i, Theme.colors.text))}
            </View>
          )}

          {stats && stats.runeMods && stats.runeMods.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Rune</Text>
              <View style={styles.modDivider} />
              {stats.runeMods.map((mod, i) => renderMod(mod, i, '#7AB648'))}
            </View>
          )}

          {stats && stats.flavourText && stats.flavourText.length > 0 && (
            <View style={styles.section}>
              {stats.flavourText.map((text, i) => (
                <Text key={i} style={styles.flavourText}>{text}</Text>
              ))}
            </View>
          )}

          <View style={styles.metaSection}>
            <Text style={styles.metaText}>Listed: {new Date(listing.first_seen).toLocaleDateString()}</Text>
            {listing.seller_account && (
              <Text style={styles.metaText}>Seller: {listing.seller_account}</Text>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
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
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.surfaceBorder,
  },
  title: {
    flex: 1,
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold as any,
    color: Theme.colors.primary,
    marginRight: Theme.spacing.md,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  content: {
    flex: 1,
    padding: Theme.spacing.lg,
  },
  itemCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
    alignItems: 'center',
    marginBottom: Theme.spacing.lg,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginBottom: Theme.spacing.md,
  },
  itemName: {
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold as any,
    textAlign: 'center',
    marginBottom: 4,
  },
  itemType: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  rarity: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold as any,
    marginBottom: Theme.spacing.sm,
  },
  ilvl: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textDim,
    marginBottom: Theme.spacing.md,
  },
  priceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: Theme.spacing.sm,
    paddingTop: Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.surfaceBorder,
  },
  price: {
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold as any,
  },
  currency: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
  },
  section: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.bold as any,
    color: Theme.colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Theme.spacing.sm,
  },
  modDivider: {
    width: '100%',
    height: 1,
    backgroundColor: `${Theme.colors.primary}30`,
    marginBottom: Theme.spacing.sm,
  },
  propRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  propName: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textSecondary,
  },
  propValue: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.text,
    fontWeight: Theme.fontWeight.medium as any,
  },
  poeModRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  modTier: {
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.bold as any,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
    minWidth: 28,
    textAlign: 'center',
  },
  poeModText: {
    flex: 1,
    fontSize: Theme.fontSize.sm,
    lineHeight: 20,
  },
  flavourText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textDim,
    fontStyle: 'italic',
    lineHeight: 20,
    marginBottom: 4,
  },
  historyChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 70,
    gap: 4,
    marginBottom: Theme.spacing.sm,
  },
  historyBarWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  historyBar: {
    width: '100%',
    maxWidth: 18,
    borderRadius: 3,
    opacity: 0.9,
  },
  historyLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  historyText: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textSecondary,
  },
  historyChange: {
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.semibold as any,
  },
  metaSection: {
    padding: Theme.spacing.lg,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
    marginBottom: Theme.spacing.xxl,
  },
  metaText: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textDim,
    marginBottom: 4,
  },
});
