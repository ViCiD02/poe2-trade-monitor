import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

type Step = {
  title: string;
  content: string;
  tip?: string;
};

const TRADE_URL_STEPS: Step[] = [
  {
    title: '1. Open Path of Exile 2 Trade',
    content: 'Open your browser and go to:\npathofexile.com/trade2',
  },
  {
    title: '2. Select Your League',
    content: 'Make sure you select the current league (e.g. "Conquerors of Wraeclast") from the league dropdown at the top.',
  },
  {
    title: '3. Filter by Your Seller Account',
    content: 'Click on "Trade Filters" to expand the filters section.\n\nFind the "Seller Account" field and type your PoE2 account name (e.g. "MyAccount#1234").\n\nYou can also set:\n• "Collapse Listings by Account" → No\n• "Sale Type" → Buyout or Fixed Price\n• "Buyout Price" → set min/max if you want to filter by price',
    tip: 'Your account name includes the # and numbers (e.g. "Steve#4567").',
  },
  {
    title: '4. Click Search',
    content: 'Click the "Search" button. The results should now show only your listed items.\n\nMake sure you see your items in the results before proceeding.',
  },
  {
    title: '5. Copy the URL',
    content: 'Once the search results load with your items, copy the FULL URL from your browser\'s address bar.\n\nIt will look something like:\nhttps://www.pathofexile.com/trade2/search/poe2/Conquerors%20of%20Wraeclast/H4sIAAAAAAA...',
    tip: 'The URL will be long and contain encoded data. That\'s normal — copy the whole thing.',
  },
  {
    title: '6. Paste in Settings',
    content: 'Come back to this app, go to Settings, and paste the URL into the "Trade Search URL" field. Tap "Save Trade URL".',
  },
];

const POESESSID_STEPS: Step[] = [
  {
    title: '1. Log Into pathofexile.com',
    content: 'Open your browser and log in to your PoE2 account at:\npathofexile.com',
  },
  {
    title: '2. Open Developer Tools',
    content: 'On Desktop (Chrome/Edge/Firefox):\n• Press F12\n• OR right-click anywhere → "Inspect"',
    tip: 'On mobile, you\'ll need to use a desktop browser or a cookie viewer app.',
  },
  {
    title: '3. Go to Application Tab',
    content: 'Click the "Application" tab at the top of the developer tools.\n\nIf you don\'t see it, click the ">>" icon to find it.',
  },
  {
    title: '4. Find Cookies',
    content: 'In the left sidebar:\n\n1. Expand "Cookies"\n2. Click on "https://www.pathofexile.com"',
  },
  {
    title: '5. Copy POESESSID',
    content: 'Look for the cookie named "POESESSID" in the list.\n\nClick on its value to select it, then copy it (Ctrl+C).',
    tip: 'POESESSID is a long string of letters and numbers. Keep it secret — it gives access to your account.',
  },
  {
    title: '6. Paste in Settings',
    content: 'Come back to this app, go to Settings, and paste it into the "POESESSID" field. Tap "Save POESESSID".',
  },
];

export function SetupGuide({ visible, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<'trade' | 'session'>('trade');
  const steps = activeTab === 'trade' ? TRADE_URL_STEPS : POESESSID_STEPS;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Setup Guide</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton} activeOpacity={0.7}>
            <Ionicons name="close" size={24} color={Theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'trade' && styles.tabActive]}
            onPress={() => setActiveTab('trade')}
            activeOpacity={0.7}
          >
            <Ionicons name="link" size={16} color={activeTab === 'trade' ? Theme.colors.background : Theme.colors.textSecondary} />
            <Text style={[styles.tabText, activeTab === 'trade' && styles.tabTextActive]}>
              Trade URL
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'session' && styles.tabActive]}
            onPress={() => setActiveTab('session')}
            activeOpacity={0.7}
          >
            <Ionicons name="key" size={16} color={activeTab === 'session' ? Theme.colors.background : Theme.colors.textSecondary} />
            <Text style={[styles.tabText, activeTab === 'session' && styles.tabTextActive]}>
              POESESSID
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepCard}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepContent}>{step.content}</Text>
              {step.tip && (
                <View style={styles.tipBox}>
                  <Ionicons name="bulb" size={14} color={Theme.colors.primaryLight} />
                  <Text style={styles.tipText}>{step.tip}</Text>
                </View>
              )}
            </View>
          ))}

          <View style={styles.doneBox}>
            <Ionicons name="checkmark-circle" size={24} color={Theme.colors.successLight} />
            <Text style={styles.doneText}>
              {activeTab === 'trade'
                ? 'Once saved, tap "Check for Sales" on the Dashboard to start monitoring!'
                : 'Once saved, your POESESSID is ready. The app uses it to access the trade API.'}
            </Text>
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
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.heavy as any,
    color: Theme.colors.primary,
    letterSpacing: 0.5,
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
  tabBar: {
    flexDirection: 'row',
    padding: Theme.spacing.lg,
    gap: Theme.spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  tabActive: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primaryLight,
  },
  tabText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold as any,
    color: Theme.colors.textSecondary,
  },
  tabTextActive: {
    color: Theme.colors.background,
  },
  content: {
    flex: 1,
    padding: Theme.spacing.lg,
  },
  stepCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  stepTitle: {
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold as any,
    color: Theme.colors.primary,
    marginBottom: Theme.spacing.sm,
  },
  stepContent: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 22,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: Theme.spacing.md,
    padding: Theme.spacing.md,
    backgroundColor: `${Theme.colors.primary}15`,
    borderRadius: Theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: `${Theme.colors.primary}30`,
  },
  tipText: {
    flex: 1,
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.primaryLight,
    lineHeight: 18,
  },
  doneBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: Theme.spacing.lg,
    backgroundColor: `rgba(91, 140, 90, 0.1)`,
    borderRadius: Theme.borderRadius.md,
    marginTop: Theme.spacing.sm,
    marginBottom: Theme.spacing.xxl,
    borderWidth: 1,
    borderColor: Theme.colors.success,
  },
  doneText: {
    flex: 1,
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.successLight,
    lineHeight: 20,
  },
});
