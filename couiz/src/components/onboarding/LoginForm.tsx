import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { Fonts, ThemeColors, TouchTarget } from '../../constants/theme';

export const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAutoFillTestCreds = () => {
    setUsername('admin');
    setPassword('admin123');
    setErrorMsg(null);
  };

  const handleLoginSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await login(username, password);
      if (!res.success) {
        setErrorMsg(res.error || 'Login failed. Please check credentials.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: any) => {
    if (e.key === 'Enter' || e.nativeEvent?.key === 'Enter') {
      handleLoginSubmit();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.container}>
          <View style={styles.card}>
            {/* Header with Feather Vector Icon */}
            <View style={styles.headerBox}>
              <View style={styles.lockBadge}>
                <Feather name="lock" size={26} color={ThemeColors.lightGreen} />
              </View>
              <Text style={styles.title}>Account Authentication</Text>
              <Text style={styles.subtitle}>Sign in with test credentials to access your COuiz workspace.</Text>
            </View>

            {/* Test Credential Quick Autofill Banner */}
            <TouchableOpacity style={styles.credentialBanner} onPress={handleAutoFillTestCreds} activeOpacity={0.8}>
              <View style={styles.credentialInfo}>
                <View style={styles.credentialTagRow}>
                  <Feather name="zap" size={12} color={ThemeColors.mustardYellow} />
                  <Text style={styles.credentialTag}>QUICK TEST LOGIN</Text>
                </View>
                <Text style={styles.credentialText}>
                  Username: <Text style={styles.boldText}>admin</Text> | Password: <Text style={styles.boldText}>admin123</Text>
                </Text>
              </View>
              <View style={styles.autofillBtnRow}>
                <Text style={styles.autofillBtn}>Fill Creds</Text>
                <Feather name="corner-down-left" size={14} color={ThemeColors.mustardYellow} />
              </View>
            </TouchableOpacity>

            {/* Error Banner */}
            {errorMsg && (
              <View style={styles.errorBox}>
                <Feather name="alert-circle" size={16} color="#FCA5A5" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {/* Username Input */}
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. admin"
              placeholderTextColor="#94A3B8"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                setErrorMsg(null);
              }}
              onSubmitEditing={handleLoginSubmit}
              returnKeyType="next"
              {...(Platform.OS === 'web' ? { onKeyDown: handleKeyDown } : {})}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Password Input with Vector Eye Toggle */}
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="••••••••"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setErrorMsg(null);
                }}
                onSubmitEditing={handleLoginSubmit}
                returnKeyType="go"
                {...(Platform.OS === 'web' ? { onKeyDown: handleKeyDown } : {})}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color={ThemeColors.lightGreen} />
              </TouchableOpacity>
            </View>

            {/* Login Submit Button with Premium Padding */}
            <TouchableOpacity
              style={[styles.loginButton, loading && styles.disabledButton]}
              onPress={handleLoginSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color="#FFFFFF" />
                  <Text style={styles.loginButtonText}>Authenticating...</Text>
                </View>
              ) : (
                <View style={styles.loadingRow}>
                  <Text style={styles.loginButtonText}>Sign In & Continue</Text>
                  <Feather name="arrow-right" size={18} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: ThemeColors.bgDark,
  },
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: ThemeColors.cardBg,
    borderWidth: 1,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 20,
    padding: 28,
  },
  headerBox: {
    alignItems: 'center',
    marginBottom: 24,
  },
  lockBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: ThemeColors.lightGreenSubtle,
    borderWidth: 1,
    borderColor: ThemeColors.lightGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontFamily: Fonts.header,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  credentialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ThemeColors.mustardYellowSubtle,
    borderWidth: 1,
    borderColor: ThemeColors.mustardYellow,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  credentialInfo: {
    flex: 1,
  },
  credentialTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  credentialTag: {
    fontSize: 10,
    fontFamily: Fonts.headerBold,
    color: ThemeColors.mustardYellow,
    fontWeight: '700',
  },
  credentialText: {
    fontSize: 12,
    fontFamily: Fonts.body,
    color: ThemeColors.textWhite,
  },
  boldText: {
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: Fonts.mono,
  },
  autofillBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },
  autofillBtn: {
    color: ThemeColors.mustardYellow,
    fontSize: 12,
    fontFamily: Fonts.headerBold,
  },
  errorBox: {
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
  inputLabel: {
    fontSize: 12,
    fontFamily: Fonts.headerBold,
    color: ThemeColors.lightGreen,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: ThemeColors.inputBg,
    borderWidth: 1.5,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 14,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    paddingVertical: TouchTarget.paddingVertical,
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#FFFFFF',
    marginBottom: 18,
  },
  passwordContainer: {
    position: 'relative',
    justifyContent: 'center',
    marginBottom: 20,
  },
  passwordInput: {
    backgroundColor: ThemeColors.inputBg,
    borderWidth: 1.5,
    borderColor: ThemeColors.cardBorder,
    borderRadius: 14,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    paddingRight: 48,
    paddingVertical: TouchTarget.paddingVertical,
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#FFFFFF',
  },
  eyeButton: {
    position: 'absolute',
    right: 14,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginButton: {
    backgroundColor: ThemeColors.rustBrown,
    paddingVertical: TouchTarget.paddingVertical,
    paddingHorizontal: TouchTarget.paddingHorizontal,
    borderRadius: TouchTarget.borderRadius,
    alignItems: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
  },
});
