import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Fonts, SkoutTheme, ThemeColors, TouchTarget } from '../constants/theme';

export const DisplayNameModal: React.FC = () => {
  const { showDisplayNameModal, setShowDisplayNameModal, updateDisplayName, userProfile, completeOnboarding } = useAuth();
  const [name, setName] = useState<string>(userProfile?.display_name || '');
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (!showDisplayNameModal) return null;

  const handleClose = () => {
    setShowDisplayNameModal(false);
    completeOnboarding();
  };

  const handleSave = async () => {
    if (!name.trim()) {
      if (Platform.OS === 'web') {
        alert('Please enter a valid display name.');
      } else {
        Alert.alert('Required Field', 'Please enter a valid display name.');
      }
      return;
    }

    try {
      setSubmitting(true);
      await updateDisplayName(name.trim());
    } catch (err) {
      console.error('Failed to update display name:', err);
      if (Platform.OS === 'web') {
        alert('Failed to save display name. Please try again.');
      } else {
        Alert.alert('Error', 'Failed to save display name. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={showDisplayNameModal}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.modalCard}>
          {/* Top Cancel (X) Close Button */}
          <TouchableOpacity style={styles.closeButton} onPress={handleClose} activeOpacity={0.8}>
            <Feather name="x" size={18} color={ThemeColors.textMuted} />
          </TouchableOpacity>

          <View style={styles.iconBadge}>
            <Feather name="user" size={26} color={ThemeColors.mustardYellow} />
          </View>
          <Text style={styles.title}>Set Preferred Name</Text>
          <Text style={styles.subtitle}>
            Enter your preferred name to personalize your learning dashboard and certificates.
          </Text>

          <Text style={styles.inputLabel}>Preferred Display Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Alex Developer"
            placeholderTextColor="#94A3B8"
            value={name}
            onChangeText={setName}
            autoFocus
            autoCapitalize="words"
            maxLength={30}
          />

          <TouchableOpacity
            style={[styles.saveButton, submitting && styles.disabledButton]}
            disabled={submitting}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.buttonRow}>
                <Text style={styles.saveButtonText}>Save & Enter Dashboard</Text>
                <Feather name="arrow-right" size={18} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    position: 'relative',
    width: '100%',
    maxWidth: 440,
    backgroundColor: ThemeColors.darkGreen,
    borderColor: ThemeColors.cardBorder,
    borderWidth: 1,
    borderRadius: 24,
    padding: 26,
    alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.4)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 8,
      },
    }),
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: ThemeColors.inputBg,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  iconBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: ThemeColors.mustardYellowSubtle,
    borderColor: ThemeColors.mustardYellow,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 8,
  },
  title: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  inputLabel: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontFamily: Fonts.headerBold,
    color: ThemeColors.lightGreen,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    width: '100%',
    backgroundColor: ThemeColors.inputBg,
    borderWidth: 1.5,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 14,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    paddingVertical: TouchTarget.paddingVertical,
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    marginBottom: 20,
  },
  saveButton: {
    width: '100%',
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    borderRadius: TouchTarget.borderRadius,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
});
