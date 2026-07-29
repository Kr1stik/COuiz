import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { apiService } from '../services/api';
import { CodeSnippet } from '../types/api';
import { useDrawer } from '../context/DrawerContext';
import { Fonts } from '../constants/theme';

export default function ExplanationScreen() {
  const router = useRouter();
  const { toggleDrawer } = useDrawer();
  const params = useLocalSearchParams<{ snippetId?: string; language?: string; codeContent?: string }>();
  
  const [snippet, setSnippet] = useState<CodeSnippet | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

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
      const data = await apiService.getSnippetById(id);
      setSnippet(data);
    } catch (err) {
      console.log('Failed to fetch snippet details from API:', err);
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
      }
    } catch (err) {
      console.log('Failed to fetch latest snippet:', err);
    } finally {
      setLoading(false);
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer}>
            <Text style={styles.hamburgerIcon}>☰</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AI Code Explanation</Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#598631" />
            <Text style={styles.loadingText}>Fetching AI Breakdown from Gemini API...</Text>
          </View>
        ) : !snippet ? (
          /* Empty / No Snippet Selected State */
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Snippet Selected</Text>
            <Text style={styles.emptySubtitle}>
              Please submit a code snippet on the Dashboard to view its AI breakdown!
            </Text>
            <TouchableOpacity style={styles.quizButton} onPress={() => router.push('/')}>
              <Text style={styles.quizButtonText}>Submit Code Snippet</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Dynamic Code Snippet Card */}
            <View style={styles.codeCard}>
              <Text style={styles.sectionBadge}>{snippet.language} Snippet</Text>
              <Text style={styles.codeText}>{snippet.code_content}</Text>
            </View>

            {/* Dynamic AI Breakdown Card */}
            <View style={styles.explanationCard}>
              <View style={styles.aiBadgeContainer}>
                <Text style={styles.aiBadgeText}>Gemini 2.5 Flash Breakdown</Text>
              </View>

              <Text style={styles.bodyText}>
                {snippet.ai_explanation || 'No AI explanation generated for this snippet.'}
              </Text>
            </View>

            {/* Start Quiz Action */}
            {snippet.quiz?.id && (
              <TouchableOpacity style={styles.quizButton} onPress={handleStartQuiz}>
                <Text style={styles.quizButtonText}>Test Your Knowledge (Start Quiz) →</Text>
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
    width: '100%',
    height: '100%',
    backgroundColor: '#161616',
  },
  container: {
    padding: 20,
    width: '100%',
    maxWidth: 1200,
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
    color: '#94A3B8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  hamburgerButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#222222',
    borderWidth: 1,
    borderColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hamburgerIcon: {
    fontSize: 20,
    color: '#3797C9',
  },
  backButton: {
    paddingRight: 12,
  },
  backButtonText: {
    color: '#3797C9',
    fontSize: 16,
    fontFamily: Fonts.bodySemiBold,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  codeCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  sectionBadge: {
    color: '#3797C9',
    fontSize: 12,
    fontFamily: Fonts.headerSemiBold,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  codeText: {
    color: '#F8FAFC',
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 20,
  },
  explanationCard: {
    backgroundColor: '#222222',
    borderRadius: 16,
    padding: 20,
    borderColor: '#333333',
    borderWidth: 1,
    marginBottom: 24,
  },
  aiBadgeContainer: {
    backgroundColor: 'rgba(55, 151, 201, 0.15)',
    borderColor: '#3797C9',
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  aiBadgeText: {
    color: '#3797C9',
    fontSize: 12,
    fontFamily: Fonts.headerSemiBold,
  },
  bodyText: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#CBD5E1',
    lineHeight: 22,
  },
  emptyCard: {
    backgroundColor: '#222222',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333333',
    padding: 30,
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
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 20,
  },
  quizButton: {
    backgroundColor: '#598631',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 40,
    shadowColor: '#598631',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  quizButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
});
