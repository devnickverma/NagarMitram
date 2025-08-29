import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

import { colors, typography, spacing, shadows } from '../constants/theme';

const { width } = Dimensions.get('window');

interface ForgotPasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ visible, onClose }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'input' | 'success'>('input');

  const handleReset = () => {
    setEmail('');
    setStep('input');
    setLoading(false);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleSendReset = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'कृपया ईमेल पता डालें / Please enter email address');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setStep('success');
    } catch (error) {
      Alert.alert('Error', 'ईमेल नहीं भेजा जा सका / Could not send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <BlurView intensity={20} style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            {/* Header */}
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              style={styles.modalHeader}
            >
              <View style={styles.headerIcon}>
                <Ionicons name="lock-closed" size={24} color="white" />
              </View>
              <Text style={styles.modalTitle}>
                {step === 'input' ? 'पासवर्ड रीसेट' : 'सफलतापूर्वक भेजा गया'}
              </Text>
              <Text style={styles.modalSubtitle}>
                {step === 'input' ? 'Forgot Password' : 'Successfully Sent'}
              </Text>
              
              <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
                <Ionicons name="close" size={20} color="white" />
              </TouchableOpacity>
            </LinearGradient>

            {/* Content */}
            <View style={styles.modalContent}>
              {step === 'input' ? (
                <>
                  <View style={styles.descriptionSection}>
                    <Text style={styles.descriptionText}>
                      अपना रजिस्टर्ड ईमेल पता डालें। हम आपको पासवर्ड रीसेट करने का लिंक भेजेंगे।
                    </Text>
                    <Text style={styles.descriptionSubtext}>
                      Enter your registered email address. We'll send you a password reset link.
                    </Text>
                  </View>

                  {/* Email Input */}
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>ईमेल पता / Email Address</Text>
                    <View style={[
                      styles.inputWrapper,
                      email ? styles.inputWrapperFocused : {}
                    ]}>
                      <View style={styles.inputIcon}>
                        <Ionicons name="mail" size={18} color={colors.primary} />
                      </View>
                      <TextInput
                        style={styles.textInput}
                        placeholder="your.email@example.com"
                        placeholderTextColor={colors.text.light}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoFocus
                      />
                    </View>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity 
                      style={styles.cancelButton}
                      onPress={handleClose}
                    >
                      <Text style={styles.cancelButtonText}>रद्द करें / Cancel</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={styles.sendButton}
                      onPress={handleSendReset}
                      disabled={loading || !email.trim()}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={loading || !email.trim() ? ['#cccccc', '#aaaaaa'] : [colors.primary, colors.primaryDark]}
                        style={styles.sendGradient}
                      >
                        {loading ? (
                          <Ionicons name="refresh" size={16} color="white" style={{ marginRight: 6 }} />
                        ) : (
                          <Ionicons name="send" size={16} color="white" style={{ marginRight: 6 }} />
                        )}
                        <Text style={styles.sendButtonText}>
                          {loading ? 'भेज रहे हैं...' : 'भेजें'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  {/* Success Content */}
                  <View style={styles.successSection}>
                    <View style={styles.successIcon}>
                      <Ionicons name="checkmark-circle" size={48} color={colors.success} />
                    </View>
                    
                    <Text style={styles.successTitle}>ईमेल भेजा गया!</Text>
                    <Text style={styles.successSubtitle}>Email Sent Successfully!</Text>
                    
                    <View style={styles.successInfo}>
                      <View style={styles.infoItem}>
                        <Ionicons name="mail" size={16} color={colors.primary} />
                        <Text style={styles.infoText}>रीसेट लिंक भेजा गया: {email}</Text>
                      </View>
                      
                      <View style={styles.infoItem}>
                        <Ionicons name="time" size={16} color={colors.primary} />
                        <Text style={styles.infoText}>5-10 मिनट में ईमेल आएगा</Text>
                      </View>
                      
                      <View style={styles.infoItem}>
                        <Ionicons name="folder" size={16} color={colors.primary} />
                        <Text style={styles.infoText}>स्पैम फोल्डर भी चेक करें</Text>
                      </View>
                      
                      <View style={styles.infoItem}>
                        <Ionicons name="calendar" size={16} color={colors.primary} />
                        <Text style={styles.infoText}>लिंक 24 घंटे के लिए वैध</Text>
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.doneButton}
                    onPress={handleClose}
                  >
                    <LinearGradient
                      colors={[colors.success, '#43a047']}
                      style={styles.doneGradient}
                    >
                      <Ionicons name="checkmark" size={18} color="white" style={{ marginRight: 6 }} />
                      <Text style={styles.doneButtonText}>समझ गया / Got It</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  modalContainer: {
    width: width * 0.9,
    maxWidth: 400,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    ...shadows.lg,
  },
  modalHeader: {
    alignItems: 'center',
    padding: spacing.xl,
    position: 'relative',
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    padding: spacing.xl,
  },
  descriptionSection: {
    marginBottom: spacing.xl,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.text.primary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  descriptionSubtext: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  inputContainer: {
    marginBottom: spacing.xl,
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
    height: 50,
  },
  inputWrapperFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  inputIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(88, 162, 142, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
    height: '100%',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButtonText: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  sendButton: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    minHeight: 44,
  },
  sendGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    minHeight: 44,
  },
  sendButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'white',
  },
  successSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  successIcon: {
    marginBottom: spacing.lg,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 4,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  successInfo: {
    gap: spacing.md,
    alignSelf: 'stretch',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  doneButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  doneGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
});