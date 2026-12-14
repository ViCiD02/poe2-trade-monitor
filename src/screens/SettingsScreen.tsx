import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../stores/appStore';
import { STORAGE_KEYS } from '../utils/constants';
import { getSetting, setSetting } from '../database/salesDb';
import { requestNotificationPermissions } from '../services/notifications';
import {
  registerBackgroundTask,
  unregisterBackgroundTask,
  getBackgroundTaskStatus,
} from '../services/backgroundPolling';
import { SetupGuide } from '../components/SetupGuide';
import { Theme } from '../theme';

export function SettingsScreen() {
  const { poesessid, accountName, league, tradeUrl, setPoeSessionId, setAccountName, setTradeUrl } = useAppStore();

  const [tempSessionId, setTempSessionId] = useState(poesessid);
  const [tempAccountName, setTempAccountName] = useState(accountName);
  const [tempTradeUrl, setTempTradeUrl] = useState(tradeUrl);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [backgroundEnabled, setBackgroundEnabled] = useState(false);
  const [saved, setSaved] = useState<'trade' | 'session' | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    setTempTradeUrl(tradeUrl);
  }, [tradeUrl]);

  const loadSettings = async () => {
    const pushSetting = await getSetting(STORAGE_KEYS.PUSH_ENABLED);
    setPushEnabled(pushSetting !== 'false');
    const bgStatus = await getBackgroundTaskStatus();
    setBackgroundEnabled(bgStatus);
  };

  const handleSaveSessionId = async () => {
    if (!tempSessionId.trim()) {
      Alert.alert('Error', 'Please enter a valid POESESSID');
      return;
    }
    await setPoeSessionId(tempSessionId.trim());
    setSaved('session');
    setTimeout(() => setSaved(null), 2000);
  };

  const handleSaveAccountName = async () => {
    if (!tempAccountName.trim()) {
      Alert.alert('Error', 'Please enter your account name');
      return;
    }
    await setAccountName(tempAccountName.trim());
  };

  const handleSaveTradeUrl = async () => {
    if (!tempTradeUrl.trim()) {
      Alert.alert('Error', 'Please enter a trade search URL');
      return;
    }
    const success = await setTradeUrl(tempTradeUrl.trim());
    if (success) {
      setSaved('trade');
      setTimeout(() => setSaved(null), 2000);
    } else {
      Alert.alert('Error', 'Invalid trade URL. Make sure you paste the full URL from pathofexile.com/trade2');
    }
  };

  const handlePushToggle = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert('Permission Required', 'Please enable notifications in your device settings');
        return;
      }
    }
    await setSetting(STORAGE_KEYS.PUSH_ENABLED, value.toString());
    setPushEnabled(value);
  };

  const handleBackgroundToggle = async (value: boolean) => {
    if (value) {
      const success = await registerBackgroundTask();
      setBackgroundEnabled(success);
      if (!success) {
        Alert.alert('Error', 'Failed to enable background monitoring');
      }
    } else {
      await unregisterBackgroundTask();
      setBackgroundEnabled(false);
    }
  };

  const SaveIndicator = ({ show }: { show: boolean }) => (
    <View style={[styles.savedIndicator, { opacity: show ? 1 : 0 }]}>
      <Ionicons name="checkmark-circle" size={14} color={Theme.colors.successLight} />
      <Text style={styles.savedText}>Saved</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <TouchableOpacity
          style={styles.guideButton}
          onPress={() => setShowGuide(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="book" size={16} color={Theme.colors.primary} />
          <Text style={styles.guideButtonText}>Setup Guide</Text>
        </TouchableOpacity>
      </View>
      <SetupGuide visible={showGuide} onClose={() => setShowGuide(false)} />

      <View style={styles.section}>
        <View style={styles.sectionLabelRow}>
          <Ionicons name="link" size={14} color={Theme.colors.primary} />
          <Text style={styles.sectionLabel}>Trade Search URL</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.hint}>
            1. Go to pathofexile.com/trade2{'\n'}
            2. Set up your search filters{'\n'}
            3. Copy the URL from your browser{'\n'}
            4. Paste it below
          </Text>
          <TextInput
            style={[styles.input, styles.urlInput]}
            value={tempTradeUrl}
            onChangeText={setTempTradeUrl}
            placeholder="https://www.pathofexile.com/trade2/search/..."
            placeholderTextColor={Theme.colors.textDim}
            autoCapitalize="none"
            autoCorrect={false}
            multiline
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveTradeUrl} activeOpacity={0.7}>
            <Text style={styles.saveButtonText}>Save Trade URL</Text>
          </TouchableOpacity>
          <View style={styles.statusRow}>
            {tradeUrl ? (
              <>
                <Ionicons name="checkmark-circle" size={12} color={Theme.colors.successLight} />
                <Text style={styles.statusOk}>Trade URL configured</Text>
              </>
            ) : (
              <>
                <Ionicons name="alert-circle" size={12} color={Theme.colors.warningLight} />
                <Text style={styles.statusWarning}>No trade URL set</Text>
              </>
            )}
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionLabelRow}>
          <Ionicons name="key" size={14} color={Theme.colors.primary} />
          <Text style={styles.sectionLabel}>POESESSID</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.hint}>
            Found in browser cookies when logged into pathofexile.com
          </Text>
          <TextInput
            style={styles.input}
            value={tempSessionId}
            onChangeText={setTempSessionId}
            placeholder="Enter your POESESSID"
            placeholderTextColor={Theme.colors.textDim}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity style={styles.saveButton} onPress={handleSaveSessionId} activeOpacity={0.7}>
            <Text style={styles.saveButtonText}>Save POESESSID</Text>
          </TouchableOpacity>
          <SaveIndicator show={saved === 'session'} />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionLabelRow}>
          <Ionicons name="notifications" size={14} color={Theme.colors.primary} />
          <Text style={styles.sectionLabel}>Notifications</Text>
        </View>

        <View style={styles.settingCard}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Text style={styles.settingHint}>Get alerted when items sell</Text>
          </View>
          <Switch
            value={pushEnabled}
            onValueChange={handlePushToggle}
            trackColor={{ false: Theme.colors.surfaceHighlight, true: Theme.colors.primaryDark }}
            thumbColor={pushEnabled ? Theme.colors.primary : Theme.colors.textDim}
          />
        </View>

        <View style={styles.settingCard}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Background Monitoring</Text>
            <Text style={styles.settingHint}>Runs about every 15 minutes (Android limit)</Text>
          </View>
          <Switch
            value={backgroundEnabled}
            onValueChange={handleBackgroundToggle}
            trackColor={{ false: Theme.colors.surfaceHighlight, true: Theme.colors.primaryDark }}
            thumbColor={backgroundEnabled ? Theme.colors.primary : Theme.colors.textDim}
          />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionLabelRow}>
          <Ionicons name="heart" size={14} color={Theme.colors.errorLight} />
          <Text style={styles.sectionLabel}>Support the Developer</Text>
        </View>
        <View style={styles.donateCard}>
          <Text style={styles.donateText}>
            If this app helped you make some currency, consider buying me a coffee! {'\n'}Every donation helps keep the project alive.
          </Text>
          <TouchableOpacity
            style={[styles.donateButton, { backgroundColor: '#0070ba' }]}
            onPress={() => Linking.openURL('https://www.paypal.com/ncp/payment/KM8M5S9GQ3F3C')}
            activeOpacity={0.7}
          >
            <Ionicons name="logo-paypal" size={18} color="#fff" />
            <Text style={styles.donateButtonText}>Donate via PayPal</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>PoE2 Trade Monitor v1.0</Text>
        <Text style={styles.footerSub}>Not affiliated with Grinding Gear Games</Text>
      </View>
    </ScrollView>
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
  guideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Theme.borderRadius.sm,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1,
    borderColor: Theme.colors.primary,
  },
  guideButtonText: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold as any,
    color: Theme.colors.primary,
  },
  section: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.xxl,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Theme.spacing.md,
  },
  sectionLabel: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold as any,
    color: Theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  hint: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textMuted,
    marginBottom: Theme.spacing.lg,
    lineHeight: 20,
  },
  input: {
    backgroundColor: Theme.colors.backgroundLight,
    borderRadius: Theme.borderRadius.sm,
    padding: Theme.spacing.md,
    color: Theme.colors.text,
    fontSize: Theme.fontSize.md,
    marginBottom: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  urlInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.borderRadius.sm,
    padding: Theme.spacing.md,
    alignItems: 'center',
  },
  saveButtonText: {
    color: Theme.colors.background,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold as any,
    letterSpacing: 0.5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Theme.spacing.md,
  },
  statusOk: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.successLight,
  },
  statusWarning: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.warningLight,
  },
  savedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Theme.spacing.md,
  },
  savedText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.successLight,
    fontWeight: Theme.fontWeight.medium as any,
  },
  settingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  settingInfo: {
    flex: 1,
    marginRight: Theme.spacing.lg,
  },
  settingLabel: {
    fontSize: Theme.fontSize.md,
    color: Theme.colors.text,
    marginBottom: 2,
    fontWeight: Theme.fontWeight.medium as any,
  },
  settingHint: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textMuted,
  },
  donateCard: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceBorder,
  },
  donateText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: Theme.spacing.lg,
  },
  donateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.sm,
  },
  donateButtonText: {
    color: '#fff',
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semibold as any,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xxl,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: Theme.fontSize.sm,
    color: Theme.colors.textDim,
    letterSpacing: 0.5,
  },
  footerSub: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textDim,
    marginTop: 4,
  },
});
