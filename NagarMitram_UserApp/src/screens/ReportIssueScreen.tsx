import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  ScrollView,
  Alert,
  Image,
  FlatList,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Location as LocationType } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { categories } from '../constants/categories';
import { issueService } from '../services/issueService';
import { useAuth } from '../contexts/AuthContext';

type NavigationProp = StackNavigationProp<RootStackParamList, 'ReportIssue'>;

const { width } = Dimensions.get('window');

// Indore-specific categories with Hindi labels
const issueCategories = [
  { 
    id: 'road', 
    title: 'सड़क समस्या', 
    subtitle: 'Road Issues',
    icon: 'car-outline', 
    color: colors.primary,
    examples: ['पोथोल्स', 'टूटी सड़क', 'ट्रैफिक जाम']
  },
  { 
    id: 'lighting', 
    title: 'रोशनी की समस्या', 
    subtitle: 'Street Lighting',
    icon: 'bulb-outline', 
    color: colors.accent,
    examples: ['स्ट्रीट लाइट', 'अंधेरा', 'बिजली']
  },
  { 
    id: 'sanitation', 
    title: 'सफाई की समस्या', 
    subtitle: 'Sanitation',
    icon: 'trash-bin-outline', 
    color: colors.primaryLight,
    examples: ['कचरा', 'गंदगी', 'नाली']
  },
  { 
    id: 'water', 
    title: 'पानी की समस्या', 
    subtitle: 'Water Supply',
    icon: 'water-outline', 
    color: colors.secondary,
    examples: ['पाइप लीक', 'पानी नहीं', 'गंदा पानी']
  },
  { 
    id: 'parks', 
    title: 'पार्क व उद्यान', 
    subtitle: 'Parks & Gardens',
    icon: 'leaf-outline', 
    color: '#4caf50',
    examples: ['टूटे झूले', 'सफाई', 'रखरखाव']
  },
  { 
    id: 'other', 
    title: 'अन्य समस्या', 
    subtitle: 'Other Issues',
    icon: 'ellipsis-horizontal-outline', 
    color: '#757575',
    examples: ['शोर', 'प्रदूषण', 'अन्य']
  },
];

const priorityLevels = [
  { 
    id: 'low', 
    title: 'सामान्य', 
    subtitle: 'Normal',
    color: colors.success, 
    icon: 'checkmark-circle-outline',
    description: 'कुछ दिनों में हल हो सकता है'
  },
  { 
    id: 'medium', 
    title: 'जरूरी', 
    subtitle: 'Urgent',
    color: colors.warning, 
    icon: 'time-outline',
    description: 'जल्दी ध्यान देने की जरूरत'
  },
  { 
    id: 'high', 
    title: 'अत्यधिक जरूरी', 
    subtitle: 'Critical',
    color: colors.error, 
    icon: 'warning-outline',
    description: 'तुरंत कार्रवाई की जरूरत'
  },
];

export default function ReportIssueScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [location, setLocation] = useState<LocationType | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission denied', 'स्थान की अनुमति चाहिए / Location access required');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});

      // Use reverse geocoding to get address
      let address = 'Indore, India';
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });

        if (reverseGeocode && reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          const parts = [
            addr.name,
            addr.street,
            addr.district || addr.subregion,
            addr.city,
            addr.region,
          ].filter(Boolean);
          address = parts.join(', ') || 'Indore, India';
        }
      } catch (geocodeError) {
        console.log('Reverse geocode error:', geocodeError);
      }

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        address: address,
      });
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Error', 'स्थान प्राप्त नहीं हो सका / Could not get location');
    } finally {
      setLocationLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'फोटो की अनुमति चाहिए / Photo access required');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImages(prev => [...prev, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert('Error', 'फोटो चुनने में समस्या / Error picking image');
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
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImages(prev => [...prev, result.assets[0].uri]);
      }
    } catch (error) {
      Alert.alert('Error', 'फोटो लेने में समस्या / Error taking photo');
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!selectedCategory || !title.trim() || !description.trim()) {
      Alert.alert('Error', 'कृपया सभी जरूरी फील्ड भरें / Please fill all required fields');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'कृपया पहले लॉगिन करें / Please login first');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'कृपया अपना स्थान चालू करें / Please enable location');
      return;
    }

    setLoading(true);
    try {
      // Upload images to Supabase Storage first
      let uploadedImageUrls: string[] = [];
      
      if (images.length > 0) {
        try {
          // Upload each image and collect the public URLs
          const uploadPromises = images.map(imageUri => 
            issueService.uploadImage(imageUri)
          );
          
          uploadedImageUrls = await Promise.all(uploadPromises);
          console.log('Images uploaded successfully:', uploadedImageUrls);
        } catch (uploadError) {
          console.error('Error uploading images:', uploadError);
          Alert.alert(
            'Warning',
            'फोटो अपलोड नहीं हो सकी, लेकिन रिपोर्ट जारी रखें? / Could not upload photos, continue with report?',
            [
              { text: 'Cancel', style: 'cancel', onPress: () => { setLoading(false); return; } },
              { text: 'Continue', onPress: () => {} }
            ]
          );
          // If user cancels, the loading will be set to false and function returns
          return;
        }
      }

      // Create issue data with uploaded image URLs
      const issueData = {
        title: title.trim(),
        description: description.trim(),
        category: selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1),
        priority: priority,
        status: 'pending',
        user_id: user.uid,
        user_name: user.displayName || user.email || 'Anonymous',
        user_email: user.email || '',
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          address: location.address,
        },
        images: uploadedImageUrls, // Use uploaded URLs instead of local URIs
        votes: 0,
        created_at: new Date().toISOString(),
      };

      // Save to Supabase
      const newIssue = await issueService.createIssue(issueData);

      Alert.alert(
        'Success',
        'आपकी शिकायत दर्ज हो गई है! / Your issue has been reported!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Return to main tabs; first tab is Home
              navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs' }],
              });
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error submitting issue:', error);
      Alert.alert('Error', 'रिपोर्ट नहीं हो सकी / Could not submit report');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2, 3].map(step => (
        <View key={step} style={styles.stepContainer}>
          <View style={[
            styles.stepCircle,
            currentStep >= step ? styles.stepActive : styles.stepInactive
          ]}>
            <Text style={[
              styles.stepNumber,
              currentStep >= step ? styles.stepNumberActive : styles.stepNumberInactive
            ]}>
              {step}
            </Text>
          </View>
          {step < 3 && (
            <View style={[
              styles.stepLine,
              currentStep > step ? styles.stepLineActive : styles.stepLineInactive
            ]} />
          )}
        </View>
      ))}
    </View>
  );

  const renderCategorySelection = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>समस्या का प्रकार चुनें</Text>
      <Text style={styles.sectionSubtitle}>Select Issue Category</Text>
      
      <FlatList
        data={issueCategories}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.categoryCard,
              selectedCategory === item.id ? styles.categoryCardSelected : {}
            ]}
            onPress={() => {
              setSelectedCategory(item.id);
              setCurrentStep(2);
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.categoryIcon, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon as any} size={28} color={item.color} />
            </View>
            <View style={styles.categoryContent}>
              <Text style={styles.categoryTitle}>{item.title}</Text>
              <Text style={styles.categorySubtitle}>{item.subtitle}</Text>
              <Text style={styles.categoryExamples}>
                {item.examples.join(' • ')}
              </Text>
            </View>
            {selectedCategory === item.id && (
              <View style={styles.selectedIndicator}>
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              </View>
            )}
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.id}
        numColumns={1}
        scrollEnabled={false}
      />
    </View>
  );

  const renderIssueDetails = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>समस्या का विवरण दें</Text>
      <Text style={styles.sectionSubtitle}>Describe the Issue</Text>

      {/* Title Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>समस्या का शीर्षक / Issue Title *</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="संक्षेप में बताएं (जैसे: कनके रोड पर गड्ढा)"
            placeholderTextColor={colors.text.light}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>
      </View>

      {/* Description Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>विस्तृत विवरण / Detailed Description *</Text>
        <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            placeholder="समस्या का पूरा विवरण दें, कब से है, कितनी गंभीर है..."
            placeholderTextColor={colors.text.light}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={500}
          />
        </View>
        <Text style={styles.characterCount}>{description.length}/500</Text>
      </View>

      {/* Priority Selection */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>प्राथमिकता / Priority Level</Text>
        <View style={styles.priorityContainer}>
          {priorityLevels.map(level => (
            <TouchableOpacity
              key={level.id}
              style={[
                styles.priorityCard,
                priority === level.id ? [styles.priorityCardSelected, { borderColor: level.color }] : {}
              ]}
              onPress={() => setPriority(level.id as any)}
              activeOpacity={0.8}
            >
              <View style={[styles.priorityIcon, { backgroundColor: level.color + '20' }]}>
                <Ionicons name={level.icon as any} size={20} color={level.color} />
              </View>
              <Text style={styles.priorityTitle}>{level.title}</Text>
              <Text style={styles.prioritySubtitle}>{level.subtitle}</Text>
              <Text style={styles.priorityDescription}>{level.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Navigation Buttons */}
      <View style={styles.stepButtons}>
        <TouchableOpacity
          style={styles.backStepButton}
          onPress={() => setCurrentStep(1)}
        >
          <Ionicons name="arrow-back" size={16} color={colors.text.secondary} />
          <Text style={styles.backStepText}>पिछला</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.nextStepButton, (!title || !description) ? styles.nextStepButtonDisabled : {}]}
          onPress={() => setCurrentStep(3)}
          disabled={!title || !description}
        >
          <Text style={styles.nextStepText}>आगे</Text>
          <Ionicons name="arrow-forward" size={16} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPhotosAndLocation = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>फोटो और स्थान</Text>
      <Text style={styles.sectionSubtitle}>Add Photos & Confirm Location</Text>

      {/* Location Section */}
      <View style={styles.locationSection}>
        <Text style={styles.inputLabel}>आपका स्थान / Your Location *</Text>
        {location ? (
          <View style={styles.locationCard}>
            <View style={styles.locationIcon}>
              <Ionicons name="location" size={24} color={colors.primary} />
            </View>
            <View style={styles.locationContent}>
              <Text style={styles.locationAddress}>{location.address}</Text>
              <Text style={styles.locationCoords}>
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.refreshLocationButton}
              onPress={getCurrentLocation}
              disabled={locationLoading}
            >
              <Ionicons
                name="refresh"
                size={20}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.getLocationButton}
            onPress={getCurrentLocation}
            disabled={locationLoading}
          >
            <Ionicons
              name="location"
              size={24}
              color="white"
            />
            <Text style={styles.getLocationButtonText}>
              {locationLoading
                ? 'स्थान प्राप्त कर रहे हैं... / Getting location...'
                : 'स्थान प्राप्त करें / Get Current Location'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Photos Section */}
      <View style={styles.photosSection}>
        <Text style={styles.inputLabel}>फोटो जोड़ें / Add Photos (Optional)</Text>
        
        <View style={styles.photoActions}>
          <TouchableOpacity style={styles.photoActionButton} onPress={takePhoto}>
            <Ionicons name="camera" size={20} color={colors.primary} />
            <Text style={styles.photoActionText}>कैमरा</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.photoActionButton} onPress={pickImage}>
            <Ionicons name="images" size={20} color={colors.primary} />
            <Text style={styles.photoActionText}>गैलरी</Text>
          </TouchableOpacity>
        </View>

        {images.length > 0 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.photosContainer}
          >
            {images.map((uri, index) => (
              <View key={index} style={styles.photoContainer}>
                <Image source={{ uri }} style={styles.photoImage} />
                <TouchableOpacity
                  style={styles.removePhotoButton}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close-circle" size={24} color={colors.error} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Final Buttons */}
      <View style={styles.stepButtons}>
        <TouchableOpacity
          style={styles.backStepButton}
          onPress={() => setCurrentStep(2)}
        >
          <Ionicons name="arrow-back" size={16} color={colors.text.secondary} />
          <Text style={styles.backStepText}>पिछला</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={loading ? ['#cccccc', '#aaaaaa'] : [colors.primary, colors.primaryDark]}
            style={styles.submitGradient}
          >
            <View style={styles.submitContent}>
              <Text style={styles.submitButtonText}>
                {loading ? 'भेज रहे हैं...' : 'रिपोर्ट भेजें / Submit Report'}
              </Text>
              {loading ? (
                <Ionicons name="refresh" size={20} color="white" style={{ marginLeft: 8 }} />
              ) : (
                <Ionicons name="send" size={20} color="white" style={{ marginLeft: 8 }} />
              )}
            </View>
          </LinearGradient>
        </TouchableOpacity>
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
            <Text style={styles.headerTitleText}>समस्या रिपोर्ट करें</Text>
            <Text style={styles.headerSubtitle}>Report an Issue</Text>
          </View>
          
          <TouchableOpacity style={styles.helpButton}>
            <Ionicons name="help-circle-outline" size={24} color="white" />
          </TouchableOpacity>
        </View>
        
        {renderStepIndicator()}
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {currentStep === 1 && renderCategorySelection()}
        {currentStep === 2 && renderIssueDetails()}
        {currentStep === 3 && renderPhotosAndLocation()}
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
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  helpButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  stepActive: {
    backgroundColor: 'white',
    borderColor: 'white',
  },
  stepInactive: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(255,255,255,0.5)',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '700',
  },
  stepNumberActive: {
    color: colors.primary,
  },
  stepNumberInactive: {
    color: 'rgba(255,255,255,0.7)',
  },
  stepLine: {
    width: 40,
    height: 2,
    marginHorizontal: 8,
  },
  stepLineActive: {
    backgroundColor: 'white',
  },
  stepLineInactive: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  sectionContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  sectionTitle: {
    fontSize: 22,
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
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.sm,
  },
  categoryCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceVariant,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  categoryContent: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 2,
  },
  categorySubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  categoryExamples: {
    fontSize: 11,
    color: colors.text.light,
    lineHeight: 14,
  },
  selectedIndicator: {
    marginLeft: spacing.sm,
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
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    ...shadows.sm,
  },
  textAreaWrapper: {
    minHeight: 120,
  },
  textInput: {
    fontSize: 16,
    color: colors.text.primary,
    lineHeight: 22,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: colors.text.light,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  priorityContainer: {
    gap: spacing.md,
  },
  priorityCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    ...shadows.sm,
  },
  priorityCardSelected: {
    backgroundColor: colors.surfaceVariant,
  },
  priorityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  priorityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  prioritySubtitle: {
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  priorityDescription: {
    fontSize: 11,
    color: colors.text.light,
    textAlign: 'center',
    lineHeight: 14,
  },
  locationSection: {
    marginBottom: spacing.lg,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.sm,
  },
  locationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  locationContent: {
    flex: 1,
  },
  locationAddress: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  locationCoords: {
    fontSize: 12,
    color: colors.text.secondary,
    fontFamily: 'monospace',
  },
  locationText: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  refreshLocationButton: {
    padding: spacing.sm,
  },
  getLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 12,
    gap: spacing.sm,
    ...shadows.md,
  },
  getLocationButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  photosSection: {
    marginBottom: spacing.lg,
  },
  photoActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  photoActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceVariant,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  photoActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  photosContainer: {
    marginTop: spacing.md,
  },
  photoContainer: {
    position: 'relative',
    marginRight: spacing.md,
  },
  photoImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  removePhotoButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  stepButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  backStepButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    gap: spacing.xs,
  },
  backStepText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  nextStepButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 12,
    gap: spacing.xs,
    ...shadows.md,
  },
  nextStepButtonDisabled: {
    opacity: 0.5,
  },
  nextStepText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '700',
  },
  submitButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.lg,
  },
  submitGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
});