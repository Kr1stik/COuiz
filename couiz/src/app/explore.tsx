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
import { useRouter } from 'expo-router';
import { apiService } from '../services/api';
import { CodeSnippet } from '../types/api';
import { useDrawer } from '../context/DrawerContext';
import { Fonts } from '../constants/theme';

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
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer}>
            <Text style={styles.hamburgerIcon}>☰</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Code Snippet Library</Text>
        </View>

        <Text style={styles.subtitle}>
          Browse and manage your saved code snippets, dynamic AI explanations, and 10-question quizzes.
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#598631" />
            <Text style={styles.loadingText}>Fetching saved snippets from database...</Text>
          </View>
        ) : snippets.length === 0 ? (
          /* Empty State */
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Snippets Saved Yet</Text>
            <Text style={styles.emptySubtitle}>
              Submit your first code snippet on the Dashboard to get instant AI analysis!
            </Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => router.push('/')}
            >
              <Text style={styles.createButtonText}>Submit New Snippet</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Live Snippets List with Solid Filled Badge and Actions */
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

                <TouchableOpacity onPress={() => handleOpenSnippet(item.id)}>
                  <Text style={styles.codeSnippetPreview} numberOfLines={4}>
                    {item.code_content}
                  </Text>
                </TouchableOpacity>

                <View style={styles.cardFooter}>
                  <TouchableOpacity
                    style={styles.deleteButtonSolid}
                    onPress={() => handleDeleteSnippet(item.id)}
                    disabled={deletingId === item.id}
                  >
                    {deletingId === item.id ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.deleteButtonText}>Delete Prompt</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.viewQuizButtonSolid} onPress={() => handleOpenSnippet(item.id)}>
                    <Text style={styles.viewQuizText}>View Explanation & 10 Quiz Questions →</Text>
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
    width: '100%',
    height: '100%',
    backgroundColor: '#121212',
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
    marginBottom: 12,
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
  headerTitle: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#94A3B8',
    marginBottom: 20,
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
    color: '#94A3B8',
  },
  emptyCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#598631',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontFamily: Fonts.header,
    fontWeight: '700',
    fontSize: 15,
  },
  snippetList: {
    gap: 16,
  },
  snippetCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 18,
    ...Platform.select({
      web: { boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.2)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 2,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  langChipSolid: {
    backgroundColor: '#3797C9',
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
    color: '#64748B',
    fontSize: 12,
    fontFamily: Fonts.body,
  },
  codeSnippetPreview: {
    backgroundColor: '#121212',
    color: '#F8FAFC',
    fontFamily: Fonts.mono,
    fontSize: 13,
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  deleteButtonSolid: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#991B1B',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Fonts.headerBold,
    fontWeight: '700',
  },
  viewQuizButtonSolid: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#598631',
  },
  viewQuizText: {
    color: '#FFFFFF',
    fontFamily: Fonts.headerBold,
    fontWeight: '700',
    fontSize: 13,
  },
});
