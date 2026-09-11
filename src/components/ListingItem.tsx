import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Theme, getCurrencyColor, formatRelativeTime } from '../theme';
import { CurrencyIcon } from './CurrencyIcon';
import { Listing } from '../database/salesDb';

interface ListingItemProps {
  listing: Listing;
  onPress?: () => void;
}

export function ListingItem({ listing, onPress }: ListingItemProps) {
  const currencyColor = getCurrencyColor(listing.price_currency);

  const content = (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        {listing.icon ? (
          <Image source={{ uri: listing.icon }} style={styles.itemIcon} />
        ) : (
          <CurrencyIcon currency={listing.price_currency} size={32} />
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.itemName} numberOfLines={1}>{listing.item_name}</Text>
        <Text style={styles.time}>Listed {formatRelativeTime(listing.first_seen)}</Text>
      </View>
      <View style={styles.priceBlock}>
        <Text style={[styles.price, { color: currencyColor }]}>{listing.price_amount}</Text>
        <Text style={styles.currency}>{listing.price_currency}</Text>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: 14,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  iconWrap: {
    marginRight: 10,
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: 4,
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
  price: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold as any,
  },
  currency: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
