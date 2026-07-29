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
import { useAuth } from '../context/AuthContext';
import { Fonts } from '../constants/theme';

export const DisplayNameModal: React.FC = () => {
  const { showDisplayNameModal, setShowDisplayNameModal, updateDisplayName, userProfile } = useAuth();
  const [name, setName] = useState<string>(userProfile?.display_name || '');
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (!showDisplayNameModal) return null;

  const handleClose = () => {
    setShowDisplayNameModal(false);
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
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <View style={styles.iconBadge}>
            <Text style={styles.iconText}>👤</Text>
          </View>
          <Text style={styles.title}>Update Display Name</Text>
          <Text style={styles.subtitle}>
            Set your custom profile name to personalize your learning experience.
          </Text>

          <Text style={styles.inputLabel}>Display Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Alex Dev"
            placeholderTextColor="#64748B"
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
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Display Name</Text>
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
    backgroundColor: '#222222',
    borderColor: '#333333',
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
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
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#94A3B8',
    fontFamily: Fonts.headerBold,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(152, 84, 48, 0.2)',
    borderColor: '#985430',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 8,
  },
  iconText: {
    fontSize: 26,
  },
  title: {
    fontSize: 20,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  inputLabel: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontFamily: Fonts.headerSemiBold,
    fontWeight: '700',
    color: '#3797C9',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  textInput: {
    width: '100%',
    backgroundColor: '#161616',
    borderWidth: 1.5,
    borderColor: '#333333',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    marginBottom: 20,
  },
  saveButton: {
    width: '100%',
    backgroundColor: '#598631',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: '0px 4px 12px rgba(89, 134, 49, 0.3)' },
      default: {
        shadowColor: '#598631',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  disabledButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
});
