import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';

type NavigationProp = StackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user, signOut } = useAuth();

  const [userProfile, setUserProfile] = useState({
    name: user?.displayName || 'User',
    email: user?.email || '',
    phone: '+91 98765-43210',
    area: 'Hinoo, Ranchi',
    address: 'House No. 123, Hinoo, Ranchi, Indore 834002',
    profileImage: user?.photoURL || null,
    totalReports: 0,
    resolvedReports: 0,
    joinedDate: 'जनवरी 2023 / January 2023',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState(userProfile);

  const updateTempProfile = (field: string, value: string) => {
    setTempProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes
      setUserProfile(tempProfile);
      Alert.alert(
        'Success',
        'प्रोफाइल अपडेट हो गई! / Profile updated successfully!'
      );
    } else {
      // Start editing
      setTempProfile(userProfile);
    }
    setIsEditing(!isEditing);
  };

  const handleCancelEdit = () => {
    setTempProfile(userProfile);
    setIsEditing(false);
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'फोटो की अनुमति चाहिए / Photo access required');
        return;
      }

      Alert.alert(
        'प्रोफाइल फोटो / Profile Photo',
        'फोटो कैसे जोड़ना चाहते हैं? / How would you like to add photo?',
        [
          { text: 'रद्द करें / Cancel', style: 'cancel' },
          { 
            text: 'कैमरा / Camera', 
            onPress: () => takePhoto()
          },
          { 
            text: 'गैलरी / Gallery', 
            onPress: () => selectFromGallery()
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'फोटो सेलेक्ट नहीं हो सकी / Could not select photo');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'कैमरा की अनुमति चाहिए / Camera access required');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setTempProfile(prev => ({ ...prev, profileImage: result.assets[0].uri }));
      }
    } catch (error) {
      Alert.alert('Error', 'फोटो नहीं ली जा सकी / Could not take photo');
    }
  };

  const selectFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setTempProfile(prev => ({ ...prev, profileImage: result.assets[0].uri }));
      }
    } catch (error) {
      Alert.alert('Error', 'गैलरी से फोटो नहीं मिली / Could not get photo from gallery');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'क्या आप वाकई लॉग आउट करना चाहते हैं? / Are you sure you want to logout?',
      [
        { text: 'रद्द करें / Cancel', style: 'cancel' },
        {
          text: 'लॉग आउट / Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Welcome' }],
              });
            } catch (error) {
              Alert.alert('Error', 'लॉग आउट नहीं हो सका / Could not logout');
            }
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      
      {/* Compact Header */}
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
          
          <Text style={styles.headerTitle}>प्रोफाइल / Profile</Text>
          
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEditToggle}
          >
            <Ionicons 
              name={isEditing ? "checkmark" : "create-outline"} 
              size={24} 
              color="white" 
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Avatar Section - Now Scrollable */}
        <View style={styles.profileSection}>
          <View style={styles.avatarSection}>
            <TouchableOpacity 
              style={styles.avatarContainer}
              onPress={isEditing ? pickImage : undefined}
              disabled={!isEditing}
            >
              {tempProfile.profileImage ? (
                <Image source={{ uri: tempProfile.profileImage }} style={styles.profileImage} />
              ) : (
                <LinearGradient
                  colors={[colors.accent, colors.primaryLight]}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>
                    {tempProfile.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </Text>
                </LinearGradient>
              )}
              
              {isEditing && (
                <View style={styles.cameraOverlay}>
                  <Ionicons name="camera" size={20} color="white" />
                </View>
              )}
              
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark" size={14} color="white" />
              </View>
            </TouchableOpacity>
            
            {!isEditing && (
              <View style={styles.profileBasicInfo}>
                <Text style={styles.profileName}>{userProfile.name}</Text>
                <Text style={styles.profileLocation}>📍 {userProfile.area}</Text>
                <Text style={styles.profileJoined}>सदस्य बने: {userProfile.joinedDate}</Text>
              </View>
            )}
          </View>

          {/* Stats Row - Now Scrollable */}
          {!isEditing && (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userProfile.totalReports}</Text>
                <Text style={styles.statLabel}>कुल रिपोर्ट्स</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userProfile.resolvedReports}</Text>
                <Text style={styles.statLabel}>हल हुई</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {Math.round((userProfile.resolvedReports / userProfile.totalReports) * 100)}%
                </Text>
                <Text style={styles.statLabel}>सफलता दर</Text>
              </View>
            </View>
          )}
        </View>
        {isEditing ? (
          // Edit Mode - Profile Form
          <View style={styles.editSection}>
            <Text style={styles.sectionTitle}>व्यक्तिगत जानकारी संपादित करें</Text>
            <Text style={styles.sectionSubtitle}>Edit Personal Information</Text>
            
            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>पूरा नाम / Full Name *</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIcon}>
                  <Ionicons name="person" size={20} color={colors.primary} />
                </View>
                <TextInput
                  style={styles.textInput}
                  value={tempProfile.name}
                  onChangeText={(text) => updateTempProfile('name', text)}
                  placeholder="आपका पूरा नाम"
                  placeholderTextColor={colors.text.light}
                />
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>ईमेल पता / Email Address *</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIcon}>
                  <Ionicons name="mail" size={20} color={colors.primary} />
                </View>
                <TextInput
                  style={styles.textInput}
                  value={tempProfile.email}
                  onChangeText={(text) => updateTempProfile('email', text)}
                  placeholder="ईमेल पता"
                  placeholderTextColor={colors.text.light}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Phone Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>मोबाइल नंबर / Phone Number *</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIcon}>
                  <Ionicons name="call" size={20} color={colors.primary} />
                </View>
                <Text style={styles.countryCode}>+91</Text>
                <TextInput
                  style={[styles.textInput, { marginLeft: spacing.sm }]}
                  value={tempProfile.phone.replace('+91 ', '')}
                  onChangeText={(text) => updateTempProfile('phone', '+91 ' + text)}
                  placeholder="मोबाइल नंबर"
                  placeholderTextColor={colors.text.light}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>
            </View>

            {/* Area Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>क्षेत्र / Area *</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIcon}>
                  <Ionicons name="location" size={20} color={colors.primary} />
                </View>
                <TextInput
                  style={styles.textInput}
                  value={tempProfile.area}
                  onChangeText={(text) => updateTempProfile('area', text)}
                  placeholder="आपका क्षेत्र (जैसे: हिनू, रांची)"
                  placeholderTextColor={colors.text.light}
                />
              </View>
            </View>

            {/* Full Address Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>पूरा पता / Full Address</Text>
              <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
                <View style={[styles.inputIcon, { alignSelf: 'flex-start', marginTop: spacing.sm }]}>
                  <Ionicons name="home" size={20} color={colors.primary} />
                </View>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={tempProfile.address}
                  onChangeText={(text) => updateTempProfile('address', text)}
                  placeholder="घर का पूरा पता..."
                  placeholderTextColor={colors.text.light}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancelEdit}>
                <Text style={styles.cancelButtonText}>रद्द करें / Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.saveButton} onPress={handleEditToggle}>
                <LinearGradient
                  colors={[colors.primary, colors.primaryDark]}
                  style={styles.saveGradient}
                >
                  <Ionicons name="checkmark" size={16} color="white" style={{ marginRight: 6 }} />
                  <Text style={styles.saveButtonText}>सेव करें / Save</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          // View Mode - Profile Info + Menu
          <>
            {/* Profile Information Display */}
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>व्यक्तिगत जानकारी / Personal Information</Text>
              
              <View style={styles.infoCard}>
                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="person" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>नाम / Name</Text>
                    <Text style={styles.infoValue}>{userProfile.name}</Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="mail" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>ईमेल / Email</Text>
                    <Text style={styles.infoValue}>{userProfile.email}</Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="call" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>मोबाइल / Phone</Text>
                    <Text style={styles.infoValue}>{userProfile.phone}</Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="location" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>क्षेत्र / Area</Text>
                    <Text style={styles.infoValue}>{userProfile.area}</Text>
                  </View>
                </View>

                <View style={styles.infoItem}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="home" size={18} color={colors.primary} />
                  </View>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>पता / Address</Text>
                    <Text style={styles.infoValue}>{userProfile.address}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Quick Menu */}
            <View style={styles.menuSection}>
              <Text style={styles.sectionTitle}>मुख्य मेनू / Main Menu</Text>
              
              <View style={styles.menuCard}>
                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={() => navigation.navigate('MainTabs', { screen: 'MyIssues' })}
                >
                  <View style={styles.menuIcon}>
                    <Ionicons name="list-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>मेरी शिकायतें</Text>
                    <Text style={styles.menuSubtitle}>My Issues & Reports</Text>
                  </View>
                  <View style={styles.menuBadge}>
                    <Text style={styles.menuBadgeText}>{userProfile.totalReports}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
                </TouchableOpacity>

                <View style={styles.menuDivider} />

                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Dashboard' })}
                >
                  <View style={styles.menuIcon}>
                    <Ionicons name="stats-chart-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>डैशबोर्ड</Text>
                    <Text style={styles.menuSubtitle}>Personal Analytics</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
                </TouchableOpacity>

                <View style={styles.menuDivider} />

                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Settings' })}
                >
                  <View style={styles.menuIcon}>
                    <Ionicons name="settings-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>सेटिंग्स</Text>
                    <Text style={styles.menuSubtitle}>App Settings & Preferences</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Support Section */}
            <View style={styles.supportSection}>
              <Text style={styles.sectionTitle}>सहायता / Support</Text>
              
              <View style={styles.menuCard}>
                <TouchableOpacity style={styles.menuItem}>
                  <View style={styles.menuIcon}>
                    <Ionicons name="help-circle-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>सहायता केंद्र</Text>
                    <Text style={styles.menuSubtitle}>Help Center & FAQ</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
                </TouchableOpacity>

                <View style={styles.menuDivider} />

                <TouchableOpacity style={styles.menuItem}>
                  <View style={styles.menuIcon}>
                    <Ionicons name="call-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>संपर्क करें</Text>
                    <Text style={styles.menuSubtitle}>Contact Support Team</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color={colors.error} />
              <Text style={styles.logoutText}>लॉग आउट / Logout</Text>
            </TouchableOpacity>
          </>
        )}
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
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.border,
    ...shadows.md,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: colors.border,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: 'white',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  verifiedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.success,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
  },
  profileBasicInfo: {
    alignItems: 'center',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 4,
  },
  profileLocation: {
    fontSize: 13,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  profileJoined: {
    fontSize: 11,
    color: colors.text.light,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceVariant,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  profileSection: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.lg,
    borderRadius: 20,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  editSection: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 56,
    ...shadows.sm,
  },
  textAreaWrapper: {
    height: 80,
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  inputIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text.primary,
    height: '100%',
  },
  textArea: {
    height: 60,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: colors.surfaceVariant,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  cancelButtonText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  saveButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.md,
  },
  saveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  infoSection: {
    padding: spacing.lg,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
  },
  menuSection: {
    padding: spacing.lg,
  },
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  menuBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: spacing.sm,
  },
  menuBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'white',
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.lg,
  },
  supportSection: {
    padding: spacing.lg,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.error + '40',
    gap: spacing.sm,
    ...shadows.sm,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.error,
  },
});