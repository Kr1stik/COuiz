import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
  ActivityIndicator,
  TextInput,
  Alert,
  Modal,
  useWindowDimensions,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useDrawer } from '../context/DrawerContext';
import { Fonts, COuizTheme, ThemeColors, TouchTarget } from '../constants/theme';
import { CodeSnippet } from '../types/api';

import { LoadingScreen } from '../components/onboarding/LoadingScreen';
import { GetStartedScreen } from '../components/onboarding/GetStartedScreen';
import { LoginForm } from '../components/onboarding/LoginForm';

const LANGUAGES = ['JavaScript', 'Python', 'TypeScript', 'Java', 'C++', 'C', 'PHP', 'C#', 'HTML', 'CSS', 'SQL'];

export default function Dashboard() {
  const router = useRouter();
  const { userProfile, isAuthenticated, onboardingStep, setOnboardingStep } = useAuth();
  const { toggleDrawer } = useDrawer();
  const { width } = useWindowDimensions();

  // Requirement 1: Native Mobile Wheel/Dialog Language Picker State
  const [selectedLang, setSelectedLang] = useState<string>('');
  const [showPickerModal, setShowPickerModal] = useState<boolean>(false);

  const [code, setCode] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
  const [loadingSnippets, setLoadingSnippets] = useState<boolean>(false);

  const isSmallScreen = width < 480;
  const displayName = userProfile?.display_name || userProfile?.username || 'Learner';

  useEffect(() => {
    if (isAuthenticated && onboardingStep === 'dashboard') {
      fetchSnippets();
    }
  }, [isAuthenticated, onboardingStep]);

  const fetchSnippets = async () => {
    try {
      setLoadingSnippets(true);
      const data = await apiService.getSnippets();
      setSnippets(data);
    } catch (err) {
      console.warn('Failed to load snippets for dashboard:', err);
    } finally {
      setLoadingSnippets(false);
    }
  };

  const handleSnippetClick = (snippetId: number) => {
    router.push({
      pathname: '/explanation',
      params: { snippetId: snippetId.toString() },
    });
  };

  const handleSubmitSnippet = async () => {
    setErrorMessage(null);

    if (!selectedLang) {
      const msg = 'Please select a programming language from the picker first!';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Select Language', msg);
      return;
    }

    if (!code.trim()) {
      const msg = 'Please enter or paste a code snippet!';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('Missing Code', msg);
      return;
    }

    try {
      setSubmitting(true);
      const snippet = await apiService.createSnippet({
        language: selectedLang,
        code_content: code.trim(),
      });

      setCode('');
      router.push({
        pathname: '/explanation',
        params: { snippetId: snippet.id.toString() },
      });
    } catch (error: any) {
      console.error('Failed to create snippet:', error);
      const msg = error.response?.data?.detail || error.message || 'Unable to save snippet.';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (onboardingStep === 'loading') {
    return <LoadingScreen onFinish={() => setOnboardingStep('get_started')} />;
  }

  if (onboardingStep === 'get_started') {
    return <GetStartedScreen onContinue={() => setOnboardingStep('login')} />;
  }

  if (onboardingStep === 'login' || !isAuthenticated) {
    return <LoginForm />;
  }

  const isInputUnlocked = Boolean(selectedLang);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Top Header Bar */}
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer} activeOpacity={0.8}>
              <Feather name="menu" size={22} color={ThemeColors.lightGreen} />
            </TouchableOpacity>
            <Text style={styles.brandTitle}>The COuiz Platform</Text>
          </View>

          {/* XP & Streak Stat Badges */}
          <View style={styles.statsRow}>
            <View style={styles.statBadgeStreak}>
              <Feather name="award" size={14} color={ThemeColors.rustBrown} />
              <Text style={styles.statText}>{userProfile?.current_streak || 0} Streak</Text>
            </View>
            <View style={styles.statBadgeXp}>
              <Feather name="zap" size={14} color={ThemeColors.mustardYellow} />
              <Text style={styles.statText}>{userProfile?.total_xp || 0} XP</Text>
            </View>
          </View>
        </View>

        {/* User Welcome Banner */}
        <View style={styles.welcomeBanner}>
          <Text style={[styles.greeting, isSmallScreen && styles.greetingSmall]}>
            Welcome back, {displayName}
          </Text>
          <Text style={styles.subGreeting}>
            Select a programming language from the wheel picker below to unlock the workspace. Submit your snippet to generate interactive Gemini AI explanations & quizzes.
          </Text>
        </View>

        {/* Code Submission Workspace */}
        <View style={styles.submissionCard}>
          <Text style={styles.cardTitle}>Code Submission Workspace</Text>
          <Text style={styles.cardSubtitle}>
            Step 1: Select Language  •  Step 2: Enter Code Snippet  •  Step 3: Submit & View AI Breakdown
          </Text>

          {/* Requirement 1: Premium Native Wheel / Dialog Language Picker Trigger */}
          <Text style={styles.inputLabel}>
            1. Select Programming Language {!selectedLang && <Text style={styles.requiredTag}>(Required)</Text>}
          </Text>

          <TouchableOpacity
            style={[styles.pickerTrigger, selectedLang ? styles.pickerTriggerSelected : null]}
            onPress={() => setShowPickerModal(true)}
            activeOpacity={0.8}
          >
            <View style={styles.pickerTriggerLeft}>
              <Feather name="code" size={18} color={selectedLang ? ThemeColors.lightGreen : '#94A3B8'} />
              <Text style={selectedLang ? styles.pickerTriggerTextSelected : styles.pickerTriggerTextPlaceholder}>
                {selectedLang ? selectedLang : 'Choose Programming Language...'}
              </Text>
            </View>
            <Feather name="chevron-down" size={20} color={ThemeColors.lightGreen} />
          </TouchableOpacity>

          {/* Code Input */}
          <Text style={styles.inputLabel}>
            2. Code Snippet {!isInputUnlocked && <Text style={styles.lockedTag}>(Locked: Select language above)</Text>}
          </Text>

          <TextInput
            style={[styles.codeArea, !isInputUnlocked && styles.codeAreaDisabled]}
            multiline
            numberOfLines={9}
            placeholder={
              isInputUnlocked
                ? `// Paste your ${selectedLang} code snippet here...\nfunction calculateTotal(items) {\n  return items.reduce((sum, i) => sum + i.price, 0);\n}`
                : 'Select a programming language above to unlock the code editor...'
            }
            placeholderTextColor={isInputUnlocked ? '#94A3B8' : ThemeColors.rustBrown}
            value={code}
            onChangeText={setCode}
            editable={isInputUnlocked}
            onSubmitEditing={handleSubmitSnippet}
            {...(Platform.OS === 'web'
              ? {
                  onKeyDown: (e: any) => {
                    if ((e.ctrlKey || e.metaKey || !e.shiftKey) && e.key === 'Enter') {
                      handleSubmitSnippet();
                    }
                  },
                }
              : {})}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {errorMessage && (
            <View style={styles.errorBanner}>
              <Feather name="alert-circle" size={16} color="#FCA5A5" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.primaryButton, (!isInputUnlocked || submitting) && styles.disabledButton]}
            onPress={handleSubmitSnippet}
            disabled={!isInputUnlocked || submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Saving Snippet to Database...</Text>
              </View>
            ) : (
              <View style={styles.loadingRow}>
                <Feather name={isInputUnlocked ? 'send' : 'lock'} size={18} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>
                  {isInputUnlocked ? 'Save Snippet & View AI Details' : 'Select Language to Unlock Submission'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Snippet Library Grid */}
        <View style={styles.snippetsSection}>
          <Text style={styles.sectionTitle}>Your Saved Snippets</Text>
          <Text style={styles.sectionSubtitle}>
            Click any code snippet card to open its detail view with Gemini AI explanation & quiz
          </Text>

          {loadingSnippets ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={ThemeColors.mustardYellow} />
              <Text style={styles.loadingBoxText}>Loading Code Snippets...</Text>
            </View>
          ) : snippets.length === 0 ? (
            <View style={styles.emptyBox}>
              <Feather name="code" size={32} color={ThemeColors.lightGreen} style={{ marginBottom: 8 }} />
              <Text style={styles.emptyTitle}>No Snippets Saved Yet</Text>
              <Text style={styles.emptyText}>Submit your first code snippet above to get started!</Text>
            </View>
          ) : (
            <View style={styles.snippetsGrid}>
              {snippets.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.snippetCard}
                  onPress={() => handleSnippetClick(item.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.langBadge}>
                      <Text style={styles.langBadgeText}>{item.language}</Text>
                    </View>
                    <View style={styles.cardActionHintRow}>
                      <Text style={styles.cardActionHint}>View AI Breakdown</Text>
                      <Feather name="chevron-right" size={16} color={ThemeColors.mustardYellow} />
                    </View>
                  </View>

                  <View style={styles.codeContainer}>
                    <Text style={styles.codePreview} numberOfLines={4}>
                      {item.code_content}
                    </Text>
                  </View>

                  <View style={styles.cardBottomRow}>
                    <View style={styles.statusRow}>
                      <Feather name="check-circle" size={14} color={ThemeColors.mustardYellow} />
                      <Text style={styles.aiStatusText}>
                        {item.ai_explanation ? 'Gemini AI Ready' : 'Click to Generate Gemini AI'}
                      </Text>
                    </View>
                    {item.quiz && (
                      <View style={styles.statusRow}>
                        <Feather name="help-circle" size={14} color={ThemeColors.textWhite} />
                        <Text style={styles.quizBadgeText}>10 Questions</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Requirement 1: Native Mobile Wheel/Dialog Language Selector Modal */}
      <Modal
        visible={showPickerModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPickerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} onPress={() => setShowPickerModal(false)} />
          <View style={styles.pickerModalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Programming Language</Text>
              <TouchableOpacity onPress={() => setShowPickerModal(false)} style={styles.modalCloseBtn}>
                <Feather name="x" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Native Mobile Wheel Component */}
            <View style={styles.nativePickerContainer}>
              <Picker
                selectedValue={selectedLang}
                onValueChange={(itemValue) => {
                  if (itemValue) {
                    setSelectedLang(itemValue);
                    setShowPickerModal(false);
                  }
                }}
                style={styles.wheelPicker}
                dropdownIconColor={ThemeColors.lightGreen}
                mode="dialog"
              >
                <Picker.Item label="-- Tap to Select Language --" value="" color="#94A3B8" />
                {LANGUAGES.map((lang) => (
                  <Picker.Item
                    key={lang}
                    label={lang}
                    value={lang}
                    color="#FFFFFF"
                  />
                ))}
              </Picker>
            </View>

            {/* Language Quick-Grid Options */}
            <ScrollView style={styles.quickGridScroll} contentContainerStyle={styles.quickGridContainer}>
              {LANGUAGES.map((lang) => {
                const isSelected = selectedLang === lang;
                return (
                  <TouchableOpacity
                    key={lang}
                    style={[styles.quickLangItem, isSelected && styles.quickLangItemSelected]}
                    onPress={() => {
                      setSelectedLang(lang);
                      setShowPickerModal(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.quickLangText, isSelected && styles.quickLangTextSelected]}>
                      {lang}
                    </Text>
                    {isSelected && <Feather name="check" size={16} color={ThemeColors.mustardYellow} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ThemeColors.bgDark,
  },
  container: {
    padding: 24,
    maxWidth: TouchTarget.borderRadius === 14 ? 1100 : 1200,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 12,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  hamburgerButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: ThemeColors.cardBg,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statBadgeStreak: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ThemeColors.rustBrownSubtle,
    borderWidth: 1,
    borderColor: ThemeColors.rustBrown,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  statBadgeXp: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ThemeColors.mustardYellowSubtle,
    borderWidth: 1,
    borderColor: ThemeColors.mustardYellow,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  statText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: Fonts.headerBold,
  },
  welcomeBanner: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    padding: 24,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  greeting: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  greetingSmall: {
    fontSize: 18,
  },
  subGreeting: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    lineHeight: 20,
  },
  submissionCard: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    padding: 26,
    marginBottom: 32,
  },
  cardTitle: {
    fontSize: 20,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: Fonts.headerBold,
    color: ThemeColors.lightGreen,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  requiredTag: {
    color: ThemeColors.mustardYellow,
    fontFamily: Fonts.bodyBold,
  },
  lockedTag: {
    color: ThemeColors.rustBrown,
    fontFamily: Fonts.bodyBold,
  },
  pickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ThemeColors.inputBg,
    borderWidth: 1.5,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 14,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    paddingVertical: TouchTarget.paddingVertical,
    marginBottom: 20,
  },
  pickerTriggerSelected: {
    borderColor: ThemeColors.lightGreen,
  },
  pickerTriggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pickerTriggerTextPlaceholder: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#94A3B8',
  },
  pickerTriggerTextSelected: {
    fontSize: 15,
    fontFamily: Fonts.headerBold,
    color: '#FFFFFF',
  },
  codeArea: {
    backgroundColor: ThemeColors.inputBg,
    borderWidth: 1.5,
    borderColor: ThemeColors.lightGreen,
    borderRadius: 14,
    padding: TouchTarget.paddingHorizontal,
    color: '#FFFFFF',
    fontFamily: Fonts.mono,
    fontSize: 14,
    minHeight: 180,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  codeAreaDisabled: {
    backgroundColor: '#041812',
    borderColor: ThemeColors.cardBorder,
    opacity: 0.7,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(153, 27, 27, 0.25)',
    borderWidth: 1,
    borderColor: '#991B1B',
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
    fontFamily: Fonts.body,
    flex: 1,
  },
  primaryButton: {
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    borderRadius: TouchTarget.borderRadius,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.55,
    backgroundColor: '#3D2A18',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
  snippetsSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    marginBottom: 18,
  },
  loadingBox: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  loadingBoxText: {
    marginTop: 12,
    color: ThemeColors.textMuted,
    fontSize: 14,
  },
  emptyBox: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptyText: {
    color: ThemeColors.textMuted,
    fontSize: 13,
  },
  snippetsGrid: {
    gap: 16,
  },
  snippetCard: {
    backgroundColor: ThemeColors.cardBg,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 16,
    padding: 20,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  langBadge: {
    backgroundColor: ThemeColors.lightGreen,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  langBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Fonts.headerBold,
  },
  cardActionHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardActionHint: {
    color: ThemeColors.mustardYellow,
    fontSize: 13,
    fontFamily: Fonts.headerBold,
  },
  codeContainer: {
    backgroundColor: ThemeColors.inputBg,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  codePreview: {
    color: '#F8FAFC',
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 20,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aiStatusText: {
    color: ThemeColors.mustardYellow,
    fontSize: 12,
    fontFamily: Fonts.bodySemiBold,
  },
  quizBadgeText: {
    color: ThemeColors.textWhite,
    fontSize: 12,
    fontFamily: Fonts.bodySemiBold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  pickerModalCard: {
    backgroundColor: ThemeColors.cardBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderTopColor: ThemeColors.cardBorder,
    padding: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalCloseBtn: {
    padding: 4,
  },
  nativePickerContainer: {
    backgroundColor: ThemeColors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    overflow: 'hidden',
    marginBottom: 16,
  },
  wheelPicker: {
    color: '#FFFFFF',
    backgroundColor: 'transparent',
    height: Platform.OS === 'ios' ? 180 : 54,
  },
  quickGridScroll: {
    maxHeight: 220,
  },
  quickGridContainer: {
    gap: 8,
  },
  quickLangItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ThemeColors.inputBg,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  quickLangItemSelected: {
    borderColor: ThemeColors.lightGreen,
    backgroundColor: ThemeColors.lightGreenSubtle,
  },
  quickLangText: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#E2E8F0',
  },
  quickLangTextSelected: {
    fontFamily: Fonts.headerBold,
    color: '#FFFFFF',
  },
});
