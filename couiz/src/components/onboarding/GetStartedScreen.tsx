import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Fonts, ThemeColors, TouchTarget } from '../../constants/theme';

interface GetStartedScreenProps {
  onContinue: () => void;
}

export const GetStartedScreen: React.FC<GetStartedScreenProps> = ({ onContinue }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.badgeRow}>
            <Feather name="zap" size={14} color={ThemeColors.mustardYellow} />
            <Text style={styles.badgeText}>Welcome to COuiz</Text>
          </View>
          <Text style={styles.mainTitle}>Master Code Snippets with AI</Text>
          <Text style={styles.description}>
            Submit or select code snippets in any programming language. Our Gemini AI engine instantly generates comprehensive line-by-line explanations and dynamic 10-question interactive quizzes to solidify your knowledge.
          </Text>
        </View>

        {/* Feature Cards Grid with Vector Icons */}
        <View style={styles.featuresGrid}>
          <View style={styles.featureCard}>
            <View style={[styles.featureIconBox, { backgroundColor: ThemeColors.lightGreenSubtle }]}>
              <Feather name="cpu" size={24} color={ThemeColors.lightGreen} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Instant AI Breakdown</Text>
              <Text style={styles.featureText}>
                Deep-dive into core logic, key algorithmic steps, and time & space complexity.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconBox, { backgroundColor: ThemeColors.mustardYellowSubtle }]}>
              <Feather name="check-square" size={24} color={ThemeColors.mustardYellow} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>10-Question Dynamic Quizzes</Text>
              <Text style={styles.featureText}>
                Test your comprehension with tailored multiple-choice quizzes created on the fly.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View style={[styles.featureIconBox, { backgroundColor: ThemeColors.rustBrownSubtle }]}>
              <Feather name="award" size={24} color={ThemeColors.rustBrown} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Gamified XP & Streaks</Text>
              <Text style={styles.featureText}>
                Earn XP points for every quiz completed and maintain your daily learning streak.
              </Text>
            </View>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity style={styles.primaryButton} onPress={onContinue} activeOpacity={0.8}>
          <View style={styles.buttonRow}>
            <Text style={styles.primaryButtonText}>Continue to Sign In</Text>
            <Feather name="arrow-right" size={18} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ThemeColors.bgDark,
  },
  container: {
    padding: 24,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
    flexGrow: 1,
    justifyContent: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: ThemeColors.lightGreenSubtle,
    borderWidth: 1,
    borderColor: ThemeColors.lightGreen,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 16,
  },
  badgeText: {
    color: ThemeColors.mustardYellow,
    fontSize: 13,
    fontFamily: Fonts.headerBold,
  },
  mainTitle: {
    fontSize: 28,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  featuresGrid: {
    gap: 16,
    marginBottom: 32,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ThemeColors.darkGreen,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 16,
    padding: 18,
    gap: 16,
  },
  featureIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featureText: {
    fontSize: 13,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    lineHeight: 18,
  },
  primaryButton: {
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    borderRadius: TouchTarget.borderRadius,
    alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: '0px 4px 14px rgba(180, 102, 23, 0.4)' },
      default: {
        shadowColor: ThemeColors.rustBrown,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 4,
      },
    }),
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
});
