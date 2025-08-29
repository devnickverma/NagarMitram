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
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { colors, typography, spacing, shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/userService';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;

export default function RegisterScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { signUp } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    area: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep1 = () => {
    return formData.name.trim() && formData.email.trim() && formData.phone.trim();
  };

  const validateStep2 = () => {
    const isValid = formData.password.length >= 6 && formData.password === formData.confirmPassword && formData.area.trim();
    console.log('Validation Step 2:', {
      passwordLength: formData.password.length,
      passwordsMatch: formData.password === formData.confirmPassword,
      hasArea: !!formData.area.trim(),
      isValid
    });
    return isValid;
  };

  const handleRegister = async () => {
    console.log('Register button clicked');
    console.log('Form data:', formData);

    if (!validateStep2()) {
      Alert.alert('Error', 'कृपया सभी फील्ड सही तरीके से भरें / Please fill all fields correctly');
      return;
    }

    setLoading(true);
    try {
      console.log('Calling signUp with:', formData.email, formData.name);
      const userCredential = await signUp(formData.email, formData.password, formData.name);

      // Save user profile to Supabase
      if (userCredential?.user) {
        await userService.saveUserProfile({
          user_id: userCredential.user.uid,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          location: formData.area,
          role: 'citizen',
          status: 'active',
        });
      }

      console.log('SignUp successful');
      Alert.alert(
        'Success',
        'खाता सफलतापूर्वक बनाया गया! / Account created successfully!\n\nPlease login with your credentials.',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Registration error:', error);
      console.error('Error details:', error.code, error.message);
      Alert.alert('Error', 'खाता नहीं बन सका / Could not create account\n\n' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2].map(step => (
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
          {step < 2 && (
            <View style={[
              styles.stepLine,
              currentStep > step ? styles.stepLineActive : styles.stepLineInactive
            ]} />
          )}
        </View>
      ))}
    </View>
  );

  const renderPersonalInfo = () => (
    <View style={styles.formSection}>
      <Text style={styles.formTitle}>व्यक्तिगत जानकारी</Text>
      <Text style={styles.formSubtitle}>Personal Information</Text>

      {/* Name Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>पूरा नाम / Full Name *</Text>
        <View style={[
          styles.inputWrapper, 
          formData.name ? styles.inputWrapperFocused : {}
        ]}>
          <View style={styles.inputIconContainer}>
            <Ionicons name="person" size={20} color={colors.primary} />
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="आपका पूरा नाम (जैसे: राजेश कुमार)"
            placeholderTextColor={colors.text.light}
            value={formData.name}
            onChangeText={(value) => updateFormData('name', value)}
            autoCapitalize="words"
          />
        </View>
      </View>

      {/* Email Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>ईमेल पता / Email Address *</Text>
        <View style={[
          styles.inputWrapper, 
          formData.email ? styles.inputWrapperFocused : {}
        ]}>
          <View style={styles.inputIconContainer}>
            <Ionicons name="mail" size={20} color={colors.primary} />
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="example@gmail.com"
            placeholderTextColor={colors.text.light}
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      {/* Phone Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>मोबाइल नंबर / Phone Number *</Text>
        <View style={[
          styles.inputWrapper, 
          formData.phone ? styles.inputWrapperFocused : {}
        ]}>
          <View style={styles.inputIconContainer}>
            <Ionicons name="call" size={20} color={colors.primary} />
          </View>
          <Text style={styles.countryCode}>+91</Text>
          <TextInput
            style={[styles.textInput, { marginLeft: spacing.sm }]}
            placeholder="9876543210"
            placeholderTextColor={colors.text.light}
            value={formData.phone}
            onChangeText={(value) => updateFormData('phone', value)}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>
      </View>

      {/* Next Button */}
      <TouchableOpacity
        style={[styles.nextButton, !validateStep1() ? styles.nextButtonDisabled : {}]}
        onPress={() => setCurrentStep(2)}
        disabled={!validateStep1()}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={!validateStep1() ? ['#cccccc', '#aaaaaa'] : [colors.primary, colors.primaryDark]}
          style={styles.nextGradient}
        >
          <Text style={styles.nextButtonText}>आगे बढ़ें / Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="white" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderAccountSetup = () => (
    <View style={styles.formSection}>
      <Text style={styles.formTitle}>खाता सेटअप</Text>
      <Text style={styles.formSubtitle}>Account Setup</Text>

      {/* Area/Location Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>आपका क्षेत्र / Your Area *</Text>
        <View style={[
          styles.inputWrapper, 
          formData.area ? styles.inputWrapperFocused : {}
        ]}>
          <View style={styles.inputIconContainer}>
            <Ionicons name="location" size={20} color={colors.primary} />
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="जैसे: हिनू, रांची / e.g., Hinoo, Ranchi"
            placeholderTextColor={colors.text.light}
            value={formData.area}
            onChangeText={(value) => updateFormData('area', value)}
            autoCapitalize="words"
          />
        </View>
      </View>

      {/* Password Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>पासवर्ड / Password *</Text>
        <View style={[
          styles.inputWrapper, 
          formData.password ? styles.inputWrapperFocused : {}
        ]}>
          <View style={styles.inputIconContainer}>
            <Ionicons name="lock-closed" size={20} color={colors.primary} />
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="कम से कम 6 अक्षर का पासवर्ड"
            placeholderTextColor={colors.text.light}
            value={formData.password}
            onChangeText={(value) => updateFormData('password', value)}
            secureTextEntry={!showPassword}
            autoCorrect={false}
          />
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons 
              name={showPassword ? 'eye-off' : 'eye'} 
              size={20} 
              color={colors.text.secondary} 
            />
          </TouchableOpacity>
        </View>
        {formData.password && (
          <Text style={[
            styles.passwordStrength,
            formData.password.length >= 6 ? { color: colors.success } : { color: colors.error }
          ]}>
            {formData.password.length >= 6 ? '✓ मजबूत पासवर्ड / Strong' : '⚠ कम से कम 6 अक्षर / Min 6 characters'}
          </Text>
        )}
      </View>

      {/* Confirm Password Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>पासवर्ड पुष्टि / Confirm Password *</Text>
        <View style={[
          styles.inputWrapper, 
          formData.confirmPassword ? styles.inputWrapperFocused : {}
        ]}>
          <View style={styles.inputIconContainer}>
            <Ionicons name="lock-closed" size={20} color={colors.primary} />
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="पासवर्ड फिर से डालें"
            placeholderTextColor={colors.text.light}
            value={formData.confirmPassword}
            onChangeText={(value) => updateFormData('confirmPassword', value)}
            secureTextEntry={!showConfirmPassword}
            autoCorrect={false}
          />
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            <Ionicons 
              name={showConfirmPassword ? 'eye-off' : 'eye'} 
              size={20} 
              color={colors.text.secondary} 
            />
          </TouchableOpacity>
        </View>
        {formData.confirmPassword && (
          <Text style={[
            styles.passwordMatch,
            formData.password === formData.confirmPassword ? { color: colors.success } : { color: colors.error }
          ]}>
            {formData.password === formData.confirmPassword ? 
              '✓ पासवर्ड मैच / Passwords match' : 
              '⚠ पासवर्ड मैच नहीं / Passwords do not match'}
          </Text>
        )}
      </View>

      {/* Terms and Conditions */}
      <View style={styles.termsContainer}>
        <Ionicons name="information-circle" size={16} color={colors.primary} />
        <Text style={styles.termsText}>
          खाता बनाकर आप हमारी सेवा की शर्तों से सहमत हैं{'\n'}
          By creating account, you agree to our terms of service
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.stepButtons}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setCurrentStep(1)}
        >
          <Ionicons name="arrow-back" size={16} color={colors.text.secondary} />
          <Text style={styles.backButtonText}>पिछला</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.registerButton}
          onPress={handleRegister}
          disabled={loading || !validateStep2()}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={loading || !validateStep2() ? ['#cccccc', '#aaaaaa'] : [colors.primary, colors.primaryDark]}
            style={styles.registerGradient}
          >
            <View style={styles.buttonContent}>
              {loading ? (
                <Ionicons name="refresh" size={20} color="white" style={{ marginRight: 8 }} />
              ) : (
                <Ionicons name="person-add" size={20} color="white" style={{ marginRight: 8 }} />
              )}
              <Text style={styles.registerButtonText}>
                {loading ? 'बना रहे हैं...' : 'खाता बनाएं'}
              </Text>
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
            <Text style={styles.headerTitleText}>नया खाता बनाएं</Text>
            <Text style={styles.headerSubtitle}>Create New Account</Text>
          </View>
          
          <View style={styles.headerSpacer} />
        </View>
        
        {renderStepIndicator()}
      </LinearGradient>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {currentStep === 1 ? renderPersonalInfo() : renderAccountSetup()}
          
          {/* Login Link */}
          <View style={styles.loginSection}>
            <Text style={styles.loginText}>पहले से खाता है? / Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>लॉग इन करें / Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  keyboardAvoid: {
    flex: 1,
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
  headerSpacer: {
    width: 40,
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
    width: 60,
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
  formSection: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  formSubtitle: {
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
    backgroundColor: colors.surfaceVariant,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 56,
    ...shadows.sm,
  },
  inputWrapperFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  inputIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(88, 162, 142, 0.1)',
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
  passwordToggle: {
    padding: spacing.xs,
  },
  passwordStrength: {
    fontSize: 12,
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },
  passwordMatch: {
    fontSize: 12,
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surfaceVariant,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  stepButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    gap: spacing.xs,
  },
  backButtonText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.md,
  },
  nextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: spacing.xs,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  registerButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.lg,
  },
  registerGradient: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  registerButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  loginSection: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  loginText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  loginLink: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '700',
    textAlign: 'center',
  },
});