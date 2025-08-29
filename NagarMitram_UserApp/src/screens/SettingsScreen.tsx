import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';

type NavigationProp = StackNavigationProp<RootStackParamList>;

export default function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  
  const [settings, setSettings] = useState({
    // Notification Settings
    pushNotifications: true,
    emailNotifications: true,
    smsAlerts: false,
    statusUpdates: true,
    nearbyIssues: true,
    
    // Privacy Settings
    locationSharing: true,
    profileVisibility: 'public',
    dataSharing: false,
    analytics: true,
    
    // App Settings
    language: 'hindi',
    theme: 'light',
    autoLocation: true,
    offlineMode: false,
  });

  const updateSetting = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleResetSettings = () => {
    Alert.alert(
      'सेटिंग्स रीसेट / Reset Settings',
      'क्या आप सभी सेटिंग्स को डिफ़ॉल्ट पर रीसेट करना चाहते हैं?\nDo you want to reset all settings to default?',
      [
        { text: 'रद्द करें / Cancel', style: 'cancel' },
        { 
          text: 'रीसेट करें / Reset', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Success', 'सेटिंग्स रीसेट हो गईं / Settings have been reset');
          }
        },
      ]
    );
  };

  const renderSettingItem = (
    title: string,
    subtitle: string,
    settingKey: string,
    icon: string,
    type: 'switch' | 'select' = 'switch',
    options?: { label: string, value: string }[]
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingIcon}>
        <Ionicons name={icon as any} size={20} color={colors.primary} />
      </View>
      
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      
      {type === 'switch' ? (
        <Switch
          value={settings[settingKey as keyof typeof settings] as boolean}
          onValueChange={(value) => updateSetting(settingKey, value)}
          trackColor={{ false: colors.border, true: colors.primary + '80' }}
          thumbColor={(settings[settingKey as keyof typeof settings] as boolean) ? colors.primary : colors.text.light}
          ios_backgroundColor={colors.border}
        />
      ) : (
        <TouchableOpacity style={styles.selectButton}>
          <Text style={styles.selectButtonText}>
            {options?.find(opt => opt.value === settings[settingKey as keyof typeof settings])?.label || 'Select'}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.text.light} />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderSectionHeader = (title: string, subtitle: string, icon: string) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIconContainer}>
        <Ionicons name={icon as any} size={20} color={colors.primary} />
      </View>
      <View style={styles.sectionTitleContainer}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      {/* Header */}
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.headerBackButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          
          <View style={styles.headerTitle}>
            <Text style={styles.headerTitleText}>सेटिंग्स</Text>
            <Text style={styles.headerSubtitle}>Settings & Preferences</Text>
          </View>
          
          <TouchableOpacity
            style={styles.resetButton}
            onPress={handleResetSettings}
          >
            <Ionicons name="refresh" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Notification Settings */}
        <View style={styles.section}>
          {renderSectionHeader(
            'सूचना सेटिंग्स',
            'Notification Settings', 
            'notifications-outline'
          )}
          
          <View style={styles.settingsGroup}>
            {renderSettingItem(
              'पुश नोटिफिकेशन',
              'Receive push notifications for updates',
              'pushNotifications',
              'phone-portrait-outline'
            )}
            
            {renderSettingItem(
              'ईमेल नोटिफिकेशन',
              'Get email updates about your reports',
              'emailNotifications',
              'mail-outline'
            )}
            
            {renderSettingItem(
              'SMS अलर्ट',
              'Receive SMS alerts for urgent updates',
              'smsAlerts',
              'chatbubble-outline'
            )}
            
            {renderSettingItem(
              'स्थिति अपडेट',
              'Get notified when issue status changes',
              'statusUpdates',
              'sync-outline'
            )}
            
            {renderSettingItem(
              'आस-पास की समस्याएं',
              'Notifications for nearby issues',
              'nearbyIssues',
              'location-outline'
            )}
          </View>
        </View>

        {/* Privacy Settings */}
        <View style={styles.section}>
          {renderSectionHeader(
            'गोपनीयता सेटिंग्स',
            'Privacy & Security Settings',
            'shield-checkmark-outline'
          )}
          
          <View style={styles.settingsGroup}>
            {renderSettingItem(
              'स्थान साझाकरण',
              'Share location for better issue reporting',
              'locationSharing',
              'location-outline'
            )}
            
            {renderSettingItem(
              'डेटा साझाकरण',
              'Share anonymized data for city analytics',
              'dataSharing',
              'analytics-outline'
            )}
            
            {renderSettingItem(
              'उपयोग विश्लेषण',
              'Help improve app with usage analytics',
              'analytics',
              'stats-chart-outline'
            )}
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          {renderSectionHeader(
            'ऐप सेटिंग्स',
            'Application Settings',
            'settings-outline'
          )}
          
          <View style={styles.settingsGroup}>
            {renderSettingItem(
              'ऑटो लोकेशन',
              'Automatically detect location when reporting',
              'autoLocation',
              'navigate-outline'
            )}
            
            {renderSettingItem(
              'ऑफलाइन मोड',
              'Save reports when no internet connection',
              'offlineMode',
              'cloud-offline-outline'
            )}
          </View>
        </View>

        {/* Support & Info */}
        <View style={styles.section}>
          {renderSectionHeader(
            'सहायता और जानकारी',
            'Support & Information',
            'help-circle-outline'
          )}
          
          <View style={styles.settingsGroup}>
            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingIcon}>
                <Ionicons name="help-circle-outline" size={20} color={colors.primary} />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>सहायता केंद्र</Text>
                <Text style={styles.settingSubtitle}>Help Center & FAQ</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.text.light} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingIcon}>
                <Ionicons name="star-outline" size={20} color={colors.primary} />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>ऐप को रेट करें</Text>
                <Text style={styles.settingSubtitle}>Rate NagarMitram on Store</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.text.light} />
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfoSection}>
          <View style={styles.appInfoCard}>
            <View style={styles.appLogo}>
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                style={styles.appLogoGradient}
              >
                <Text style={styles.appLogoIcon}>🏛️</Text>
              </LinearGradient>
            </View>
            
            <Text style={styles.appName}>NagarMitram</Text>
            <Text style={styles.appVersion}>संस्करण 1.0.0 / Version 1.0.0</Text>
            <Text style={styles.appTagline}>Indore Civic Platform</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 50,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  resetButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  section: {
    paddingTop: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  sectionTitleContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  settingsGroup: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 11,
    color: colors.text.secondary,
    lineHeight: 14,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: spacing.xs,
  },
  selectButtonText: {
    fontSize: 12,
    color: colors.text.primary,
    fontWeight: '500',
  },
  appInfoSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  appInfoCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  appLogo: {
    marginBottom: spacing.lg,
  },
  appLogoGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  appLogoIcon: {
    fontSize: 30,
  },
  appName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  appVersion: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  appTagline: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
});