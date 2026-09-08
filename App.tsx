import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';

import { DashboardScreen } from './src/screens/DashboardScreen';
import { SalesScreen } from './src/screens/SalesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { useAppStore } from './src/stores/appStore';
import { configureNotificationHandler } from './src/services/notifications';
import { registerBackgroundTask } from './src/services/backgroundPolling';
import { Theme } from './src/theme';

configureNotificationHandler();

const Tab = createBottomTabNavigator();

export default function App() {
  const { isLoading, initialize } = useAppStore();

  useEffect(() => {
    initialize();
    registerBackgroundTask();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingIcon}>
          <Ionicons name="swap-horizontal" size={40} color={Theme.colors.primary} />
        </View>
        <Text style={styles.loadingText}>POE2 Trade Notifier</Text>
        <ActivityIndicator size="small" color={Theme.colors.primary} style={styles.spinner} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'Dashboard') {
              iconName = focused ? 'pulse' : 'pulse-outline';
            } else if (route.name === 'Sales') {
              iconName = focused ? 'receipt' : 'receipt-outline';
            } else if (route.name === 'Settings') {
              iconName = focused ? 'options' : 'options-outline';
            } else {
              iconName = 'help-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: Theme.colors.primary,
          tabBarInactiveTintColor: Theme.colors.textDim,
          tabBarStyle: {
            backgroundColor: Theme.colors.surface,
            borderTopColor: Theme.colors.surfaceBorder,
            borderTopWidth: 1,
            height: 60,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: Theme.fontWeight.medium as any,
            letterSpacing: 0.5,
          },
          headerStyle: {
            backgroundColor: Theme.colors.background,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: Theme.colors.surfaceBorder,
          },
          headerTintColor: Theme.colors.text,
          headerTitleStyle: {
            fontWeight: Theme.fontWeight.bold as any,
            fontSize: Theme.fontSize.lg,
            letterSpacing: 1,
            textTransform: 'uppercase',
          },
        })}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ headerTitle: 'Dashboard' }}
        />
        <Tab.Screen
          name="Sales"
          component={SalesScreen}
          options={{ headerTitle: 'Sales History' }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ headerTitle: 'Settings' }}
        />
      </Tab.Navigator>
      <StatusBar style="light" />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Theme.colors.primary,
    marginBottom: 20,
  },
  loadingText: {
    color: Theme.colors.primary,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold as any,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  spinner: {
    marginTop: 20,
  },
});
