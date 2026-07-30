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
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { apiService } from '../services/api';
import { CodeSnippet } from '../types/api';
import { useDrawer } from '../context/DrawerContext';
import { Fonts, SkoutTheme, ThemeColors, TouchTarget } from '../constants/theme';

export default function ExploreScreen() {
  const router = useRouter();
  const { toggleDrawer } = useDrawer();

  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    fetchSnippets();
  }, []);

  const fetchSnippets = async () => {
    try {
      setLoading(true);
      const data = await apiService.getSnippets();
      setSnippets(data);
    } catch (err) {
      console.warn('[API Warning]: Error loading snippets from server:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSnippet = (id: number) => {
    router.push({
      pathname: '/explanation',
      params: { snippetId: id.toString() },
    });
  };

  const handleDeleteSnippet = async (id: number) => {
    const confirmDelete = () => {
      executeDelete(id);
    };

    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to delete this code prompt from your history?')) {
        confirmDelete();
      }
    } else {
      Alert.alert(
        'Delete Snippet',
        'Are you sure you want to delete this code prompt from your history?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: confirmDelete },
        ]
      );
    }
  };

  const executeDelete = async (id: number) => {
    try {
      setDeletingId(id);
      await apiService.deleteSnippet(id);
      setSnippets((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Failed to delete snippet:', err);
      if (Platform.OS === 'web') {
        alert('Could not delete snippet. Please try again.');
      } else {
        Alert.alert('Error', 'Could not delete snippet. Please try again.');
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer} activeOpacity={0.8}>
            <Feather name="menu" size={22} color={ThemeColors.lightGreen} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Code Snippet Library</Text>
        </View>

        <Text style={styles.subtitle}>
          Browse and manage your saved code snippets, dynamic AI explanations, and 10-question quizzes.
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={ThemeColors.mustardYellow} />
            <Text style={styles.loadingText}>Fetching saved snippets from database...</Text>
          </View>
        ) : snippets.length === 0 ? (
          /* Empty State */
          <View style={styles.emptyCard}>
            <Feather name="code" size={36} color={ThemeColors.lightGreen} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyTitle}>No Snippets Saved Yet</Text>
            <Text style={styles.emptySubtitle}>
              Submit your first code snippet on the Dashboard to get instant AI analysis!
            </Text>
            <TouchableOpacity style={styles.createButton} onPress={() => router.push('/')} activeOpacity={0.8}>
              <View style={styles.buttonRow}>
                <Text style={styles.createButtonText}>Submit New Snippet</Text>
                <Feather name="plus-circle" size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </View>
        ) : (
          /* Live Snippets List with Skout Colors and Feather Icons */
          <View style={styles.snippetList}>
            {snippets.map((item) => (
              <View key={item.id} style={styles.snippetCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.langChipSolid}>
                    <Text style={styles.langText}>{item.language}</Text>
                  </View>
                  <Text style={styles.dateText}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                </View>

                <TouchableOpacity onPress={() => handleOpenSnippet(item.id)} activeOpacity={0.8}>
                  <Text style={styles.codeSnippetPreview} numberOfLines={4}>
                    {item.code_content}
                  </Text>
                </TouchableOpacity>

                <View style={styles.cardFooter}>
                  <TouchableOpacity
                    style={styles.deleteButtonSolid}
                    onPress={() => handleDeleteSnippet(item.id)}
                    disabled={deletingId === item.id}
                    activeOpacity={0.8}
                  >
                    {deletingId === item.id ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <View style={styles.buttonRow}>
                        <Feather name="trash-2" size={14} color="#FFFFFF" />
                        <Text style={styles.deleteButtonText}>Delete Prompt</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.viewQuizButtonSolid}
                    onPress={() => handleOpenSnippet(item.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.buttonRow}>
                      <Text style={styles.viewQuizText}>View Explanation & 10 Quiz Questions</Text>
                      <Feather name="arrow-right" size={16} color="#FFFFFF" />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 16,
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
  headerTitle: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    marginBottom: 24,
    lineHeight: 20,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
  },
  emptyCard: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    padding: 32,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
  },
  createButton: {
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    borderRadius: TouchTarget.borderRadius,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontFamily: Fonts.header,
    fontWeight: '700',
    fontSize: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  snippetList: {
    gap: 18,
  },
  snippetCard: {
    backgroundColor: ThemeColors.cardBg,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 18,
    padding: 22,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  langChipSolid: {
    backgroundColor: ThemeColors.lightGreen,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  langText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Fonts.headerBold,
    fontWeight: '700',
  },
  dateText: {
    color: ThemeColors.textMuted,
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  codeSnippetPreview: {
    backgroundColor: ThemeColors.inputBg,
    color: '#F8FAFC',
    fontFamily: Fonts.mono,
    fontSize: 13,
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  deleteButtonSolid: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#991B1B',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: Fonts.headerBold,
  },
  viewQuizButtonSolid: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: ThemeColors.rustBrown,
  },
  viewQuizText: {
    color: '#FFFFFF',
    fontFamily: Fonts.headerBold,
    fontWeight: '700',
    fontSize: 13,
  },
});
