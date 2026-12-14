import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme';
import { loadCurrencyIcons, getCachedCurrencyIcon, normalizeCurrency } from '../services/currencyIcons';

const CURRENCY_IMAGES: Record<string, any> = {
  divine: require('../../assets/currencies/divine.png'),
  chaos: require('../../assets/currencies/chaos.webp'),
  exalted: require('../../assets/currencies/exalted.png'),
  mirror: require('../../assets/currencies/mirror.webp'),
  regal: require('../../assets/currencies/regal.webp'),
  alchemy: require('../../assets/currencies/alchemy.webp'),
  alch: require('../../assets/currencies/alchemy.webp'),
  augmentation: require('../../assets/currencies/augmentation.webp'),
  aug: require('../../assets/currencies/augmentation.webp'),
  transmutation: require('../../assets/currencies/transmutation.webp'),
  transmute: require('../../assets/currencies/transmutation.webp'),
  vaal: require('../../assets/currencies/vaal.png'),
};

const CURRENCY_COLORS: Record<string, string> = {
  divine: '#E8CC44',
  chaos: '#C49A2A',
  exalted: '#8B6FD4',
  mirror: '#E06090',
  regal: '#C0C0C0',
  alchemy: '#FFD700',
  alch: '#FFD700',
  augmentation: '#87CEEB',
  aug: '#87CEEB',
  transmutation: '#90EE90',
  transmute: '#90EE90',
      vaal: '#8B0000',
};

/** Returns the first image source that is available for a currency. */
function useCurrencyImage(currency: string) {
  const key = normalizeCurrency(String(currency ?? ''));
  const localImage = CURRENCY_IMAGES[key];
  const [remoteUrl, setRemoteUrl] = useState<string | undefined>(() => getCachedCurrencyIcon(key));
  const [localFailed, setLocalFailed] = useState(false);

  useEffect(() => {
    setRemoteUrl(getCachedCurrencyIcon(key));
    setLocalFailed(false);
  }, [key]);

  useEffect(() => {
    if (remoteUrl) return;
    let active = true;
    loadCurrencyIcons().then((map) => {
      if (active) setRemoteUrl(map[key]);
    });
    return () => {
      active = false;
    };
  }, [key, remoteUrl]);

  const useLocal = localImage && !localFailed;
  const source = useLocal ? localImage : remoteUrl ? { uri: remoteUrl } : null;

  return { source, onError: () => setLocalFailed(true), hasImage: !!source };
}

interface CurrencyIconProps {
  currency: string;
  size?: number;
  showLabel?: boolean;
  style?: ViewStyle;
}

export function CurrencyIcon({ currency, size = 28, showLabel = false, style }: CurrencyIconProps) {
  const color = CURRENCY_COLORS[String(currency).toLowerCase()] || '#87CEEB';
  const image = useCurrencyImage(currency);

  return (
    <View style={[styles.container, style]}>
      {image.hasImage ? (
        <Image
          source={image.source as any}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
          }}
          resizeMode="cover"
          onError={image.onError}
        />
      ) : (
        <View
          style={[
            styles.fallbackCircle,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: color,
              backgroundColor: `${color}15`,
            },
          ]}
        >
          <Ionicons name="cash" size={Math.round(size * 0.5)} color={color} />
        </View>
      )}
      {showLabel && (
        <Text style={[styles.label, { color }]}>{currency}</Text>
      )}
    </View>
  );
}

interface CurrencyBadgeProps {
  currency: string;
  amount: number | string;
  style?: ViewStyle;
}

export function CurrencyBadge({ currency, amount, style }: CurrencyBadgeProps) {
  const color = CURRENCY_COLORS[String(currency).toLowerCase()] || '#87CEEB';
  const image = useCurrencyImage(currency);

  return (
    <View style={[styles.badge, { borderColor: `${color}40` }, style]}>
      {image.hasImage ? (
        <Image
          source={image.source as any}
          style={styles.badgeImage}
          resizeMode="cover"
          onError={image.onError}
        />
      ) : (
        <View style={[styles.badgeFallback, { backgroundColor: `${color}20` }]}>
          <Ionicons name="cash" size={12} color={color} />
        </View>
      )}
      <Text style={[styles.badgeAmount, { color }]}>{amount}</Text>
      <Text style={[styles.badgeCurrency, { color: `${color}99` }]}>{currency}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fallbackCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  label: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold as any,
    textTransform: 'capitalize',
    letterSpacing: 0.5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: 20,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 10,
    borderWidth: 1,
    gap: 4,
  },
  badgeImage: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  badgeFallback: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeAmount: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.bold as any,
  },
  badgeCurrency: {
    fontSize: Theme.fontSize.xs,
    textTransform: 'capitalize',
  },
});
