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
import { Feather } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { apiService } from '../services/api';
import { Question } from '../types/api';
import { useDrawer } from '../context/DrawerContext';
import { useAuth } from '../context/AuthContext';
import { Fonts, SkoutTheme, ThemeColors, TouchTarget } from '../constants/theme';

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
        {/* Header Navigation & Top Bar with Feather Icons */}
        <View style={styles.topBar}>
          <View style={styles.leftNavGroup}>
            <TouchableOpacity style={styles.hamburgerButton} onPress={toggleDrawer} activeOpacity={0.8}>
              <Feather name="menu" size={20} color={ThemeColors.lightGreen} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
              <View style={styles.buttonRow}>
                <Feather name="arrow-left" size={16} color={ThemeColors.lightGreen} />
                <Text style={styles.backLink}>Exit Quiz</Text>
              </View>
            </TouchableOpacity>
          </View>
          <Text style={styles.quizTitle}>Interactive Quiz</Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={ThemeColors.mustardYellow} />
            <Text style={styles.loadingText}>Fetching quiz questions from database...</Text>
          </View>
        ) : questions.length === 0 ? (
          /* Empty State */
          <View style={styles.emptyCard}>
            <Feather name="help-circle" size={36} color={ThemeColors.lightGreen} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyTitle}>No Quiz Questions Found</Text>
            <Text style={styles.emptySubtitle}>
              Submit a new code snippet on the Dashboard to generate a dynamic AI quiz!
            </Text>
            <TouchableOpacity style={styles.doneButton} onPress={() => router.push('/')} activeOpacity={0.8}>
              <Text style={styles.doneButtonText}>Go to Dashboard</Text>
            </TouchableOpacity>
          </View>
        ) : isCompleted ? (
          /* Final Results Screen */
          <View style={styles.resultBox}>
            <View style={styles.awardBadge}>
              <Feather name="award" size={32} color={ThemeColors.mustardYellow} />
            </View>
            <Text style={styles.resultTitle}>
              {finalScore >= 80 ? 'Outstanding Job!' : finalScore >= 50 ? 'Good Attempt!' : 'Keep Learning!'}
            </Text>
            <Text style={styles.resultScoreTitle}>{finalScore}% Score</Text>
            <Text style={styles.resultSubtitle}>
              You earned <Text style={styles.xpHighlight}>+{earnedXp} XP</Text> for completing this quiz!
            </Text>

            <TouchableOpacity style={styles.doneButton} onPress={() => router.push('/')} activeOpacity={0.8}>
              <View style={styles.buttonRow}>
                <Text style={styles.doneButtonText}>Complete & Back to Dashboard</Text>
                <Feather name="check" size={18} color="#FFFFFF" />
              </View>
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
                        activeOpacity={0.8}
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
                    <TouchableOpacity style={styles.prevButton} onPress={handlePrev} activeOpacity={0.8}>
                      <View style={styles.buttonRow}>
                        <Feather name="arrow-left" size={16} color="#CBD5E1" />
                        <Text style={styles.prevButtonText}>Previous</Text>
                      </View>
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
                      activeOpacity={0.8}
                    >
                      <View style={styles.buttonRow}>
                        <Text style={styles.nextButtonText}>Next Question</Text>
                        <Feather name="arrow-right" size={16} color="#FFFFFF" />
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[
                        styles.submitButton,
                        (!selectedChoiceId || submitting) && styles.disabledButton,
                      ]}
                      disabled={!selectedChoiceId || submitting}
                      onPress={handleFinishQuiz}
                      activeOpacity={0.8}
                    >
                      {submitting ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <View style={styles.buttonRow}>
                          <Text style={styles.submitButtonText}>Finish & Submit Quiz</Text>
                          <Feather name="check-circle" size={18} color="#FFFFFF" />
                        </View>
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
    backgroundColor: ThemeColors.bgDark,
  },
  container: {
    padding: 24,
    width: '100%',
    maxWidth: 900,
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
    color: ThemeColors.textMuted,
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
    fontWeight: '800',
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  leftNavGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  backLink: {
    color: ThemeColors.lightGreen,
    fontSize: 15,
    fontFamily: Fonts.bodySemiBold,
  },
  quizTitle: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  progressSection: {
    marginBottom: 20,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: ThemeColors.inputBg,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: ThemeColors.lightGreen,
  },
  progressText: {
    fontSize: 12,
    color: ThemeColors.textMuted,
    fontFamily: Fonts.bodySemiBold,
    textAlign: 'right',
  },
  questionCard: {
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    padding: 24,
    borderColor: ThemeColors.cardBorder,
    borderWidth: 1,
  },
  questionText: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 26,
    marginBottom: 22,
  },
  optionsContainer: {
    gap: 14,
    marginBottom: 24,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ThemeColors.inputBg,
    borderColor: ThemeColors.cardBorder,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: TouchTarget.paddingHorizontal - 4,
    gap: 12,
  },
  optionSelected: {
    borderColor: ThemeColors.lightGreen,
    backgroundColor: ThemeColors.lightGreenSubtle,
  },
  optionBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: ThemeColors.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  optionBadgeSelected: {
    backgroundColor: ThemeColors.lightGreen,
    borderColor: ThemeColors.lightGreen,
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
    backgroundColor: ThemeColors.inputBg,
    paddingVertical: TouchTarget.paddingVertical - 2,
    paddingHorizontal: TouchTarget.paddingHorizontal - 4,
    borderRadius: TouchTarget.borderRadius - 2,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
  },
  prevButtonText: {
    color: '#CBD5E1',
    fontFamily: Fonts.headerSemiBold,
    fontSize: 14,
  },
  nextButton: {
    backgroundColor: ThemeColors.lightGreen,
    paddingVertical: TouchTarget.paddingVertical - 2,
    paddingHorizontal: TouchTarget.paddingHorizontal - 4,
    borderRadius: TouchTarget.borderRadius - 2,
    marginLeft: 'auto',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontFamily: Fonts.header,
    fontWeight: '700',
    fontSize: 15,
  },
  submitButton: {
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical - 2,
    paddingHorizontal: TouchTarget.paddingHorizontal - 4,
    borderRadius: TouchTarget.borderRadius - 2,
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
    backgroundColor: ThemeColors.cardBg,
    borderRadius: 18,
    borderColor: ThemeColors.cardBorder,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    marginTop: 20,
  },
  awardBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: ThemeColors.mustardYellowSubtle,
    borderWidth: 1,
    borderColor: ThemeColors.mustardYellow,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  resultScoreTitle: {
    fontSize: 34,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: ThemeColors.mustardYellow,
    marginBottom: 8,
  },
  resultSubtitle: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  xpHighlight: {
    color: ThemeColors.mustardYellow,
    fontFamily: Fonts.bodyBold,
    fontWeight: '700',
  },
  doneButton: {
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    borderRadius: TouchTarget.borderRadius,
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontFamily: Fonts.header,
    fontWeight: '700',
    fontSize: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
