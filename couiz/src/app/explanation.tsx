import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { apiService } from '../services/api';
import { CodeSnippet } from '../types/api';
import { useDrawer } from '../context/DrawerContext';
import { Fonts, COuizTheme, ThemeColors, TouchTarget } from '../constants/theme';

export default function ExplanationScreen() {
  const router = useRouter();
  const { toggleDrawer } = useDrawer();
  const params = useLocalSearchParams<{ snippetId?: string }>();

  const [snippet, setSnippet] = useState<CodeSnippet | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [generating, setGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (params.snippetId) {
      loadSnippet(parseInt(params.snippetId, 10));
    } else {
      fetchLatestSnippet();
    }
  }, [params.snippetId]);

  const loadSnippet = async (id: number) => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const data = await apiService.getSnippetById(id);
      setSnippet(data);

      if (!data.ai_explanation || !data.quiz) {
        handleGenerateAI(id);
      }
    } catch (err: any) {
      console.error('Failed to fetch snippet details:', err);
      setErrorMsg('Failed to load snippet details. Please verify backend connectivity.');
    } finally {
      setLoading(false);
    }
  };

  const fetchLatestSnippet = async () => {
    try {
      setLoading(true);
      const snippets = await apiService.getSnippets();
      if (snippets && snippets.length > 0) {
        setSnippet(snippets[0]);
        if (!snippets[0].ai_explanation || !snippets[0].quiz) {
          handleGenerateAI(snippets[0].id);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch latest snippet:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAI = async (targetId?: number) => {
    const id = targetId || snippet?.id;
    if (!id) return;

    try {
      setGenerating(true);
      setErrorMsg(null);
      const updatedSnippet = await apiService.generateSnippetAI(id);
      setSnippet(updatedSnippet);
    } catch (err: any) {
      console.error('Gemini API Generation Error:', err);
      const msg = err.response?.data?.detail || err.message || 'Gemini API call failed.';
      setErrorMsg(`AI Generation Error: ${msg}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleStartQuiz = () => {
    const quizId = snippet?.quiz?.id;
    router.push({
      pathname: '/quiz',
      params: quizId ? { quizId: quizId.toString() } : undefined,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Bar */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer} activeOpacity={0.8}>
            <Feather name="menu" size={20} color={ThemeColors.lightGreen} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/')} style={styles.backButton} activeOpacity={0.8}>
            <View style={styles.backButtonRow}>
              <Feather name="arrow-left" size={18} color={ThemeColors.lightGreen} />
              <Text style={styles.backButtonText}>Dashboard</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Gemini AI Code Detail</Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={ThemeColors.mustardYellow} />
            <Text style={styles.loadingText}>Fetching Code Snippet from Database...</Text>
          </View>
        ) : !snippet ? (
          <View style={styles.emptyCard}>
            <Feather name="code" size={32} color={ThemeColors.lightGreen} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyTitle}>No Snippet Selected</Text>
            <Text style={styles.emptySubtitle}>
              Please select a code snippet on the Dashboard to view its Gemini AI breakdown!
            </Text>
            <TouchableOpacity style={styles.quizButton} onPress={() => router.push('/')} activeOpacity={0.8}>
              <Text style={styles.quizButtonText}>Return to Dashboard</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Dynamic Code Snippet Card */}
            <View style={styles.codeCard}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.langChip}>
                  <Text style={styles.langChipText}>{snippet.language}</Text>
                </View>
                <Text style={styles.snippetIdText}>Snippet #{snippet.id}</Text>
              </View>
              <Text style={styles.codeText}>{snippet.code_content}</Text>
            </View>

            {/* Error Banner */}
            {errorMsg && (
              <View style={styles.errorBox}>
                <Feather name="alert-circle" size={16} color="#FCA5A5" />
                <Text style={styles.errorText}>{errorMsg}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={() => handleGenerateAI()} activeOpacity={0.8}>
                  <Feather name="refresh-cw" size={12} color="#FFFFFF" />
                  <Text style={styles.retryBtnText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Requirement 5: Continuous Professional Loading Spinner */}
            <View style={styles.explanationCard}>
              <View style={styles.aiBadgeHeader}>
                <View style={styles.aiBadgeContainer}>
                  <Feather name="zap" size={14} color={ThemeColors.mustardYellow} />
                  <Text style={styles.aiBadgeText}>Gemini AI Explanation</Text>
                </View>
                <TouchableOpacity
                  style={[styles.regenerateBtn, generating && styles.disabledBtn]}
                  onPress={() => handleGenerateAI()}
                  disabled={generating}
                  activeOpacity={0.8}
                >
                  {generating ? (
                    <ActivityIndicator size="small" color={ThemeColors.mustardYellow} />
                  ) : (
                    <View style={styles.regenerateRow}>
                      <Feather name="refresh-cw" size={13} color={ThemeColors.lightGreen} />
                      <Text style={styles.regenerateBtnText}>Refresh AI</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {generating ? (
                <View style={styles.generatingContainer}>
                  <ActivityIndicator size="large" color={ThemeColors.mustardYellow} />
                  <Text style={styles.generatingTitle}>Analyzing Code Snippet...</Text>
                  <Text style={styles.generatingSubtext}>
                    Hang tight! Gemini AI is generating a line-by-line explanation and 10 interactive quiz questions...
                  </Text>
                </View>
              ) : (
                <Text style={styles.bodyText}>
                  {snippet.ai_explanation || 'No AI explanation generated for this snippet yet.'}
                </Text>
              )}
            </View>

            {/* Start Quiz Action Button */}
            {snippet.quiz?.id ? (
              <TouchableOpacity style={styles.quizButton} onPress={handleStartQuiz} activeOpacity={0.8}>
                <View style={styles.quizButtonRow}>
                  <Text style={styles.quizButtonText}>Test Your Knowledge (Start 10-Question Quiz)</Text>
                  <Feather name="arrow-right" size={18} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.quizButton, generating && styles.disabledBtn]}
                onPress={() => handleGenerateAI()}
                disabled={generating}
                activeOpacity={0.8}
              >
                <Text style={styles.quizButtonText}>
                  {generating ? 'Analyzing Code Snippet...' : 'Generate 10-Question Quiz with Gemini'}
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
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
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
    flexGrow: 1,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 14,
  },
  hamburgerButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: ThemeColors.cardBg,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    paddingRight: 12,
  },
  backButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backButtonText: {
    color: ThemeColors.lightGreen,
    fontSize: 15,
    fontFamily: Fonts.bodySemiBold,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  codeCard: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    padding: 22,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  langChip: {
    backgroundColor: ThemeColors.lightGreen,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  langChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Fonts.headerBold,
  },
  snippetIdText: {
    color: ThemeColors.textMuted,
    fontSize: 12,
    fontFamily: Fonts.mono,
  },
  codeText: {
    color: '#F8FAFC',
    fontFamily: Fonts.mono,
    fontSize: 14,
    lineHeight: 22,
  },
  errorBox: {
    backgroundColor: 'rgba(153, 27, 27, 0.25)',
    borderWidth: 1,
    borderColor: '#991B1B',
    borderRadius: 14,
    padding: 16,
    marginBottom: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 13,
    fontFamily: Fonts.body,
    flex: 1,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#991B1B',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Fonts.headerBold,
  },
  explanationCard: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    padding: 24,
    borderColor: ThemeColors.cardBorder,
    borderWidth: 1,
    marginBottom: 26,
  },
  aiBadgeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    flexWrap: 'wrap',
    gap: 10,
  },
  aiBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: ThemeColors.mustardYellowSubtle,
    borderColor: ThemeColors.mustardYellow,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  aiBadgeText: {
    color: ThemeColors.mustardYellow,
    fontSize: 13,
    fontFamily: Fonts.headerSemiBold,
  },
  regenerateBtn: {
    backgroundColor: ThemeColors.inputBg,
    borderWidth: 1,
    borderColor: ThemeColors.lightGreen,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  regenerateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  regenerateBtnText: {
    color: ThemeColors.lightGreen,
    fontSize: 12,
    fontFamily: Fonts.headerBold,
  },
  generatingContainer: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  generatingTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontFamily: Fonts.header,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
  },
  generatingSubtext: {
    color: ThemeColors.textMuted,
    fontSize: 13,
    fontFamily: Fonts.body,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 420,
  },
  bodyText: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#E2E8F0',
    lineHeight: 24,
  },
  emptyCard: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    padding: 32,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    textAlign: 'center',
    marginBottom: 20,
  },
  quizButton: {
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    borderRadius: TouchTarget.borderRadius,
    alignItems: 'center',
    marginBottom: 40,
  },
  quizButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quizButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
});
