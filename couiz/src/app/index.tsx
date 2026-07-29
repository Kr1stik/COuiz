import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useDrawer } from '../context/DrawerContext';
import { Fonts } from '../constants/theme';

const LANGUAGES = ['JavaScript', 'Python', 'TypeScript', 'Java', 'C++', 'C', 'PHP', 'C#', 'HTML', 'CSS', 'SQL'];

export default function Dashboard() {
  const router = useRouter();
  const { userProfile } = useAuth();
  const { toggleDrawer } = useDrawer();
  const { width } = useWindowDimensions();

  const [code, setCode] = useState('');
  const [selectedLang, setSelectedLang] = useState('JavaScript');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSmallScreen = width < 480;
  const displayName = userProfile?.display_name || userProfile?.username || 'Learner';

  const handleGenerateQuiz = async () => {
    setErrorMessage(null);

    if (!code.trim()) {
      const msg = 'Please paste a code snippet first!';
      if (Platform.OS === 'web') {
        alert(msg);
      } else {
        Alert.alert('Missing Code', msg);
      }
      return;
    }

    try {
      setSubmitting(true);
      const snippet = await apiService.createSnippet({
        language: selectedLang,
        code_content: code,
      });

      router.push({
        pathname: '/explanation',
        params: { snippetId: snippet.id.toString() },
      });
    } catch (error: any) {
      console.error('Failed to create snippet:', error);
      const serverDetail = error.response?.data?.detail || error.response?.data?.error || error.message;
      const friendlyMsg = serverDetail || 'Unable to generate AI explanation. Please verify your connection or GEMINI_API_KEY.';
      
      setErrorMessage(friendlyMsg);
      if (Platform.OS !== 'web') {
        Alert.alert('AI Generation Error', friendlyMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Bar with Hamburger Menu Toggle */}
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer}>
              <Text style={styles.hamburgerIcon}>☰</Text>
            </TouchableOpacity>
            <Text style={styles.brandTitle}>The COuiz Platform</Text>
          </View>

          {/* User Welcome Workspace Banner */}
          <View style={styles.welcomeBanner}>
            <Text style={[styles.greeting, isSmallScreen && styles.greetingSmall]}>
              Welcome back, {displayName}
            </Text>
            <Text style={styles.subGreeting}>
              Submit any code snippet below. Our AI engine will generate a detailed explanation and a 10-question interactive quiz.
            </Text>
          </View>

          {/* Dynamic Code Submission Workspace Section */}
          <View style={styles.submissionCard}>
            <Text style={styles.cardTitle}>Code Analysis & Quiz Workspace</Text>
            <Text style={styles.cardSubtitle}>
              Select your programming language and paste your code snippet to generate 10 interactive quiz questions.
            </Text>

            {/* Language Selector */}
            <Text style={styles.inputLabel}>Language</Text>
            <View style={styles.langSelector}>
              {LANGUAGES.map((lang) => {
                const isSelected = selectedLang === lang;
                return (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.langChipDefault,
                      isSelected && styles.langChipSelected,
                    ]}
                    onPress={() => setSelectedLang(lang)}
                  >
                    <Text
                      style={[
                        styles.langChipTextDefault,
                        isSelected && styles.langChipTextSelected,
                      ]}
                    >
                      {lang}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Text Input */}
            <Text style={styles.inputLabel}>Code Snippet</Text>
            <TextInput
              style={styles.codeArea}
              multiline
              numberOfLines={9}
              placeholder={`// Paste your ${selectedLang} code snippet here...\nfunction calculateFactorial(n) {\n  if (n <= 1) return 1;\n  return n * calculateFactorial(n - 1);\n}`}
              placeholderTextColor="#64748B"
              value={code}
              onChangeText={setCode}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Offline / Error Connection Banner */}
            {errorMessage && (
              <View style={styles.errorBanner}>
                <View style={styles.errorTextGroup}>
                  <Text style={styles.errorTitle}>Generation Error</Text>
                  <Text style={styles.errorSubtitle}>{errorMessage}</Text>
                </View>
                <TouchableOpacity onPress={() => setErrorMessage(null)}>
                  <Text style={styles.errorClose}>✕</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Action Submit Button */}
            <TouchableOpacity
              style={[styles.primaryButton, submitting && styles.disabledButton]}
              onPress={handleGenerateQuiz}
              disabled={submitting}
            >
              {submitting ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#FFFFFF" />
                  <Text style={styles.loadingText}>Generating AI Explanation & 10 Questions...</Text>
                </View>
              ) : (
                <Text style={styles.primaryButtonText}>Generate AI Explanation & 10 Questions</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#121212',
  },
  keyboardView: {
    flex: 1,
    width: '100%',
  },
  container: {
    padding: 20,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    flexGrow: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 16,
  },
  hamburgerButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#242424',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hamburgerIcon: {
    fontSize: 22,
    color: '#3797C9',
  },
  brandTitle: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  welcomeBanner: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    ...Platform.select({
      web: { boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.3)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  greeting: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  greetingSmall: {
    fontSize: 18,
  },
  subGreeting: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#94A3B8',
    lineHeight: 20,
  },
  submissionCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 22,
    ...Platform.select({
      web: { boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.25)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 2,
      },
    }),
  },
  cardTitle: {
    fontSize: 20,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#94A3B8',
    marginBottom: 20,
    lineHeight: 20,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: Fonts.headerBold,
    fontWeight: '700',
    color: '#3797C9',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  langSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  langChipDefault: {
    backgroundColor: '#2A2A2A',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  langChipSelected: {
    backgroundColor: '#598631',
  },
  langChipTextDefault: {
    fontSize: 13,
    fontFamily: Fonts.bodySemiBold,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  langChipTextSelected: {
    color: '#FFFFFF',
    fontFamily: Fonts.bodyBold,
    fontWeight: '700',
  },
  codeArea: {
    backgroundColor: '#121212',
    color: '#F8FAFC',
    fontFamily: Fonts.mono,
    fontSize: 14,
    borderRadius: 12,
    padding: 16,
    minHeight: 200,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#991B1B',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  errorTextGroup: {
    flex: 1,
    marginRight: 10,
  },
  errorTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: Fonts.headerBold,
    fontWeight: '700',
    marginBottom: 2,
  },
  errorSubtitle: {
    color: '#FCA5A5',
    fontSize: 13,
    fontFamily: Fonts.body,
    lineHeight: 18,
  },
  errorClose: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    padding: 4,
  },
  primaryButton: {
    backgroundColor: '#598631',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: '0px 4px 14px rgba(89, 134, 49, 0.4)' },
      default: {
        shadowColor: '#598631',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 3,
      },
    }),
  },
  disabledButton: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
});
