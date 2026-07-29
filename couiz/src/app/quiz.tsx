import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { apiService } from '../services/api';
import { Question } from '../types/api';
import { useDrawer } from '../context/DrawerContext';
import { useAuth } from '../context/AuthContext';
import { Fonts } from '../constants/theme';

export default function QuizScreen() {
  const router = useRouter();
  const { toggleDrawer } = useDrawer();
  const { refreshProfile } = useAuth();
  const params = useLocalSearchParams<{ quizId?: string }>();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedChoices, setSelectedChoices] = useState<Record<number, number>>({});
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [finalScore, setFinalScore] = useState<number>(0);
  const [earnedXp, setEarnedXp] = useState<number>(0);

  useEffect(() => {
    loadQuizData();
  }, [params.quizId]);

  const loadQuizData = async () => {
    try {
      setLoading(true);
      const snippets = await apiService.getSnippets();
      if (snippets && snippets.length > 0) {
        let targetSnippet = snippets[0];
        if (params.quizId) {
          const matched = snippets.find((s) => s.quiz?.id === parseInt(params.quizId!, 10));
          if (matched) targetSnippet = matched;
        }
        if (targetSnippet?.quiz?.questions && targetSnippet.quiz.questions.length > 0) {
          setQuestions(targetSnippet.quiz.questions);
        }
      }
    } catch (err) {
      console.log('Failed to fetch dynamic quiz questions from API:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = questions[currentIndex];
  const selectedChoiceId = selectedChoices[currentIndex];

  const handleSelectChoice = (choiceId: number) => {
    if (isCompleted) return;
    setSelectedChoices((prev) => ({
      ...prev,
      [currentIndex]: choiceId,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleFinishQuiz = async () => {
    if (submitting || questions.length === 0) return;

    setSubmitting(true);
    let correctCount = 0;

    questions.forEach((q, idx) => {
      const selectedId = selectedChoices[idx];
      const correctChoice = q.choices.find((c) => c.is_correct);
      if (selectedId && correctChoice && selectedId === correctChoice.id) {
        correctCount++;
      }
    });

    const scorePct = Math.round((correctCount / questions.length) * 100);
    const xpGained = correctCount * 25;

    setFinalScore(scorePct);
    setEarnedXp(xpGained);

    try {
      const quizIdNum = params.quizId ? parseInt(params.quizId, 10) : 1;
      await apiService.submitQuizAttempt({
        quiz: quizIdNum,
        score: scorePct,
        earned_xp: xpGained,
      });
      await refreshProfile();
    } catch (err) {
      console.log('Submitted attempt to API:', err);
    } finally {
      setSubmitting(false);
      setIsCompleted(true);
    }
  };

  const progressPct = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Navigation & Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.leftNavGroup}>
            <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer}>
              <Text style={styles.hamburgerIcon}>☰</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.backLink}>← Exit Quiz</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.quizTitle}>Interactive Quiz</Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#598631" />
            <Text style={styles.loadingText}>Fetching 5 quiz questions from backend API...</Text>
          </View>
        ) : questions.length === 0 ? (
          /* Empty State when no questions exist */
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Quiz Questions Found</Text>
            <Text style={styles.emptySubtitle}>
              Submit a new code snippet on the Dashboard to generate a dynamic 5-question AI quiz!
            </Text>
            <TouchableOpacity style={styles.doneButton} onPress={() => router.push('/')}>
              <Text style={styles.doneButtonText}>Go to Dashboard</Text>
            </TouchableOpacity>
          </View>
        ) : isCompleted ? (
          /* Final Results Screen */
          <View style={styles.resultBox}>
            <Text style={styles.resultEmoji}>
              {finalScore >= 80 ? '🎉 Great Job!' : finalScore >= 50 ? '👍 Good Attempt!' : '💪 Keep Learning!'}
            </Text>
            <Text style={styles.resultScoreTitle}>{finalScore}% Score</Text>
            <Text style={styles.resultSubtitle}>
              You earned <Text style={styles.xpHighlight}>+{earnedXp} XP</Text> for completing this quiz!
            </Text>

            <TouchableOpacity style={styles.doneButton} onPress={() => router.push('/')}>
              <Text style={styles.doneButtonText}>Complete & Back to Dashboard</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Active Question Step */
          <>
            {/* Progress Tracker */}
            <View style={styles.progressSection}>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
              </View>
              <Text style={styles.progressText}>
                Question {currentIndex + 1} of {questions.length}
              </Text>
            </View>

            {/* Question Card */}
            {currentQuestion && (
              <View style={styles.questionCard}>
                <Text style={styles.questionText}>{currentQuestion.text}</Text>

                {/* Options */}
                <View style={styles.optionsContainer}>
                  {currentQuestion.choices.map((choice, optionIdx) => {
                    const isSelected = selectedChoiceId === choice.id;
                    const letterBadge = String.fromCharCode(65 + optionIdx);

                    const optionStyle: StyleProp<ViewStyle>[] = [styles.optionCard];
                    const textStyle: StyleProp<TextStyle>[] = [styles.optionText];
                    const badgeStyle: StyleProp<ViewStyle>[] = [styles.optionBadge];

                    if (isSelected) {
                      optionStyle.push(styles.optionSelected);
                      textStyle.push(styles.optionTextSelected);
                      badgeStyle.push(styles.optionBadgeSelected);
                    }

                    return (
                      <TouchableOpacity
                        key={choice.id}
                        style={optionStyle}
                        onPress={() => handleSelectChoice(choice.id)}
                      >
                        <View style={badgeStyle}>
                          <Text style={styles.badgeText}>{letterBadge}</Text>
                        </View>
                        <Text style={textStyle}>{choice.text}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Question Navigation Controls */}
                <View style={styles.navigationRow}>
                  {currentIndex > 0 && (
                    <TouchableOpacity style={styles.prevButton} onPress={handlePrev}>
                      <Text style={styles.prevButtonText}>← Previous</Text>
                    </TouchableOpacity>
                  )}

                  {currentIndex < questions.length - 1 ? (
                    <TouchableOpacity
                      style={[
                        styles.nextButton,
                        !selectedChoiceId && styles.disabledButton,
                      ]}
                      disabled={!selectedChoiceId}
                      onPress={handleNext}
                    >
                      <Text style={styles.nextButtonText}>Next Question →</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[
                        styles.submitButton,
                        (!selectedChoiceId || submitting) && styles.disabledButton,
                      ]}
                      disabled={!selectedChoiceId || submitting}
                      onPress={handleFinishQuiz}
                    >
                      {submitting ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.submitButtonText}>Finish & Submit Quiz</Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              </View>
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
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#94A3B8',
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  leftNavGroup: {
    flexDirection: 'row',
    alignItems: 'center',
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
  backLink: {
    color: '#3797C9',
    fontSize: 15,
    fontFamily: Fonts.bodySemiBold,
  },
  quizTitle: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  progressSection: {
    marginBottom: 20,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#262626',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#598631',
  },
  progressText: {
    fontSize: 12,
    color: '#94A3B8',
    fontFamily: Fonts.bodySemiBold,
    textAlign: 'right',
  },
  questionCard: {
    backgroundColor: '#222222',
    borderRadius: 16,
    padding: 20,
    borderColor: '#333333',
    borderWidth: 1,
  },
  questionText: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 26,
    marginBottom: 20,
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161616',
    borderColor: '#333333',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  optionSelected: {
    borderColor: '#598631',
    backgroundColor: 'rgba(89, 134, 49, 0.15)',
  },
  optionBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#262626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionBadgeSelected: {
    backgroundColor: '#598631',
  },
  badgeText: {
    fontSize: 14,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  optionText: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: '#CBD5E1',
    flex: 1,
    lineHeight: 20,
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontFamily: Fonts.bodyBold,
  },
  navigationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  prevButton: {
    backgroundColor: '#262626',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  prevButtonText: {
    color: '#CBD5E1',
    fontFamily: Fonts.headerSemiBold,
    fontSize: 14,
  },
  nextButton: {
    backgroundColor: '#598631',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginLeft: 'auto',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontFamily: Fonts.header,
    fontWeight: '700',
    fontSize: 15,
  },
  submitButton: {
    backgroundColor: '#598631',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginLeft: 'auto',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontFamily: Fonts.header,
    fontWeight: '700',
    fontSize: 15,
  },
  disabledButton: {
    opacity: 0.5,
  },
  resultBox: {
    backgroundColor: '#222222',
    borderRadius: 16,
    borderColor: '#333333',
    borderWidth: 1,
    padding: 30,
    alignItems: 'center',
    marginTop: 20,
  },
  resultEmoji: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  resultScoreTitle: {
    fontSize: 32,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#598631',
    marginBottom: 8,
  },
  resultSubtitle: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
  },
  xpHighlight: {
    color: '#598631',
    fontFamily: Fonts.bodyBold,
    fontWeight: '700',
  },
  doneButton: {
    backgroundColor: '#985430',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontFamily: Fonts.header,
    fontWeight: '700',
    fontSize: 15,
  },
});
