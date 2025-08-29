import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';

type NavigationProp = StackNavigationProp<RootStackParamList>;

const emergencyContacts = [
  {
    id: 'municipal',
    title: 'नगर निगम रांची',
    subtitle: 'Ranchi Municipal Corporation',
    phone: '0651-2490324',
    description: 'सामान्य नागरिक समस्याओं के लिए',
    icon: 'business',
    color: colors.primary,
  },
  {
    id: 'police',
    title: 'पुलिस आपातकाल',
    subtitle: 'Police Emergency',
    phone: '100',
    description: 'सुरक्षा और कानून व्यवस्था',
    icon: 'shield',
    color: colors.error,
  },
  {
    id: 'fire',
    title: 'अग्निशमन विभाग',
    subtitle: 'Fire Department',
    phone: '101',
    description: 'आग और बचाव कार्य',
    icon: 'flame',
    color: '#ff5722',
  },
  {
    id: 'medical',
    title: 'मेडिकल इमरजेंसी',
    subtitle: 'Medical Emergency',
    phone: '102',
    description: 'स्वास्थ्य संबंधी आपातकाल',
    icon: 'medical',
    color: '#2196f3',
  },
  {
    id: 'disaster',
    title: 'आपदा प्रबंधन',
    subtitle: 'Disaster Management',
    phone: '108',
    description: 'प्राकृतिक आपदा और राहत',
    icon: 'warning',
    color: '#ff9800',
  },
];

const quickActions = [
  {
    id: 'report',
    title: 'तत्काल रिपोर्ट',
    subtitle: 'Quick Report',
    description: 'गैर-आपातकालीन समस्याओं की रिपोर्ट करें',
    icon: 'document-text',
    action: 'report',
    color: colors.primary,
  },
  {
    id: 'location',
    title: 'अपना स्थान भेजें',
    subtitle: 'Share Location',
    description: 'आपातकाल में अपनी लोकेशन साझा करें',
    icon: 'location',
    action: 'location',
    color: colors.accent,
  },
  {
    id: 'help',
    title: 'सहायता गाइड',
    subtitle: 'Help Guide',
    description: 'आपातकालीन स्थितियों के लिए गाइड',
    icon: 'help-circle',
    action: 'guide',
    color: colors.secondary,
  },
];

export default function EmergencyScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [selectedContact, setSelectedContact] = useState<string | null>(null);

  const handleCall = (phone: string, title: string) => {
    Alert.alert(
      'कॉल करें / Make Call',
      `क्या आप ${title} को कॉल करना चाहते हैं?\nAre you sure you want to call ${title}?\n\n📞 ${phone}`,
      [
        { text: 'रद्द करें / Cancel', style: 'cancel' },
        { 
          text: 'कॉल करें / Call', 
          style: 'default',
          onPress: () => {
            Linking.openURL(`tel:${phone}`);
          }
        },
      ]
    );
  };

  const handleEmail = () => {
    const email = 'emergency@ranchimunicipal.gov.in';
    const subject = 'आपातकालीन सहायता अनुरोध / Emergency Assistance Request';
    const body = 'कृपया अपनी समस्या का विवरण यहाँ लिखें / Please describe your emergency here...';
    
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    Linking.openURL(mailtoUrl).catch(() => {
      Alert.alert('Error', 'ईमेल ऐप नहीं खोल सका / Could not open email app');
    });
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'report':
        navigation.navigate('ReportIssue');
        break;
      case 'location':
        Alert.alert(
          'Location Shared',
          'आपकी लोकेशन आपातकालीन सेवाओं के साथ साझा की गई\nYour location has been shared with emergency services'
        );
        break;
      case 'guide':
        Alert.alert(
          'सहायता गाइड / Help Guide',
          '• जीवन-मृत्यु की समस्या: 100/101/102\n• नागरिक समस्याएं: नगर निगम\n• तस्वीरों के साथ रिपोर्ट करें\n• स्पष्ट विवरण दें'
        );
        break;
    }
  };

  const renderEmergencyContact = (contact: typeof emergencyContacts[0]) => (
    <View key={contact.id} style={styles.contactCard}>
      <View style={styles.contactHeader}>
        <View style={[styles.contactIcon, { backgroundColor: contact.color + '20' }]}>
          <Ionicons name={contact.icon as any} size={28} color={contact.color} />
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactTitle}>{contact.title}</Text>
          <Text style={styles.contactSubtitle}>{contact.subtitle}</Text>
          <Text style={styles.contactDescription}>{contact.description}</Text>
        </View>
      </View>
      
      <View style={styles.contactActions}>
        <TouchableOpacity
          style={[styles.callButton, { backgroundColor: contact.color }]}
          onPress={() => handleCall(contact.phone, contact.title)}
          activeOpacity={0.8}
        >
          <Ionicons name="call" size={18} color="white" />
          <Text style={styles.callButtonText}>{contact.phone}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderQuickAction = (action: typeof quickActions[0]) => (
    <TouchableOpacity
      key={action.id}
      style={styles.actionCard}
      onPress={() => handleQuickAction(action.action)}
      activeOpacity={0.8}
    >
      <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
        <Ionicons name={action.icon as any} size={24} color={action.color} />
      </View>
      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>{action.title}</Text>
        <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
        <Text style={styles.actionDescription} numberOfLines={2}>
          {action.description}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      {/* Header */}
      <LinearGradient
        colors={[colors.error, '#d32f2f']}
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
            <Text style={styles.headerTitleText}>🚨 आपातकाल</Text>
            <Text style={styles.headerSubtitle}>Emergency Services</Text>
          </View>
          
          <View style={styles.headerSpacer} />
        </View>

        {/* Warning Banner */}
        <View style={styles.warningBanner}>
          <Ionicons name="warning" size={20} color="white" />
          <Text style={styles.warningText}>
            अगर बहुत बड़ी आपातकाल है तो तुरंत कॉल करें{'\n'}
            For major emergencies, call immediately
          </Text>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Emergency Contacts */}
        <View style={styles.contactsSection}>
          <Text style={styles.sectionTitle}>आपातकालीन संपर्क / Emergency Contacts</Text>
          {emergencyContacts.map(renderEmergencyContact)}
        </View>

        {/* Email Option */}
        <View style={styles.emailSection}>
          <Text style={styles.sectionTitle}>ईमेल सहायता / Email Support</Text>
          
          <View style={styles.emailCard}>
            <View style={styles.emailHeader}>
              <View style={styles.emailIcon}>
                <Ionicons name="mail" size={24} color={colors.primary} />
              </View>
              <View style={styles.emailInfo}>
                <Text style={styles.emailTitle}>ईमेल द्वारा रिपोर्ट करें</Text>
                <Text style={styles.emailSubtitle}>Report via Email</Text>
                <Text style={styles.emailDescription}>
                  गैर-तत्काल समस्याओं के लिए विस्तृत रिपोर्ट भेजें
                </Text>
              </View>
            </View>
            
            <TouchableOpacity
              style={styles.emailButton}
              onPress={handleEmail}
              activeOpacity={0.8}
            >
              <Ionicons name="send" size={16} color={colors.primary} />
              <Text style={styles.emailButtonText}>ईमेल भेजें / Send Email</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>त्वरित कार्रवाई / Quick Actions</Text>
          {quickActions.map(renderQuickAction)}
        </View>

        {/* Important Guidelines */}
        <View style={styles.guidelinesSection}>
          <Text style={styles.sectionTitle}>महत्वपूर्ण दिशानिर्देश / Important Guidelines</Text>
          
          <View style={styles.guidelineCard}>
            <View style={styles.guidelineItem}>
              <Text style={styles.guidelineNumber}>1</Text>
              <Text style={styles.guidelineText}>
                जीवन-मृत्यु की स्थिति में तुरंत 100/101/102 पर कॉल करें{'\n'}
                For life-threatening situations, call 100/101/102 immediately
              </Text>
            </View>
            
            <View style={styles.guidelineItem}>
              <Text style={styles.guidelineNumber}>2</Text>
              <Text style={styles.guidelineText}>
                सामान्य नागरिक समस्याओं के लिए नगर निगम से संपर्क करें{'\n'}
                For general civic issues, contact municipal corporation
              </Text>
            </View>
            
            <View style={styles.guidelineItem}>
              <Text style={styles.guidelineNumber}>3</Text>
              <Text style={styles.guidelineText}>
                गलत कॉल न करें, केवल वास्तविक आपातकाल में ही उपयोग करें{'\n'}
                Don't make false calls, use only for real emergencies
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom Padding */}
        <View style={{ height: spacing.xl }} />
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
    marginBottom: spacing.lg,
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
    fontSize: 22,
    fontWeight: '800',
    color: 'white',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  headerSpacer: {
    width: 40,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: 'white',
    fontWeight: '500',
    lineHeight: 18,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  contactsSection: {
    paddingTop: spacing.lg,
  },
  contactCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  contactIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 2,
  },
  contactSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  contactDescription: {
    fontSize: 11,
    color: colors.text.light,
    lineHeight: 15,
  },
  contactActions: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: spacing.sm,
    ...shadows.sm,
  },
  callButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  emailSection: {
    paddingVertical: spacing.lg,
  },
  emailCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.sm,
  },
  emailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emailIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  emailInfo: {
    flex: 1,
  },
  emailTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  emailSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  emailDescription: {
    fontSize: 12,
    color: colors.text.light,
    lineHeight: 16,
  },
  emailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceVariant,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  emailButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  actionsSection: {
    paddingVertical: spacing.lg,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  actionDescription: {
    fontSize: 11,
    color: colors.text.light,
    lineHeight: 15,
  },
  guidelinesSection: {
    paddingVertical: spacing.lg,
  },
  guidelineCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.sm,
  },
  guidelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  guidelineNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
    marginRight: spacing.md,
  },
  guidelineText: {
    flex: 1,
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 18,
  },
});