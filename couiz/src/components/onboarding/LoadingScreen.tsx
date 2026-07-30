import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Fonts } from '../../constants/theme';

interface LoadingScreenProps {
  onFinish: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity style={styles.container} activeOpacity={0.9} onPress={onFinish}>
        {/* Simple, centered flat white text logo for COuiz on solid #6D9773 background */}
        <View style={styles.logoWrapper}>
          <Text style={styles.logoText}>COuiz</Text>
          <Text style={styles.subText}>AI CODE & QUIZ</Text>
        </View>

        <ActivityIndicator size="small" color="#FFFFFF" style={styles.loader} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#6D9773',
  },
  container: {
    flex: 1,
    backgroundColor: '#6D9773',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoWrapper: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 54,
    fontFamily: Fonts.header,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
    textAlign: 'center',
  },
  subText: {
    fontSize: 13,
    fontFamily: Fonts.headerBold,
    color: '#E2F1E7',
    letterSpacing: 3,
    marginTop: 6,
    textAlign: 'center',
  },
  loader: {
    position: 'absolute',
    bottom: 60,
  },
});
