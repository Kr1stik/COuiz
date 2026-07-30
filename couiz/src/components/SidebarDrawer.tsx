import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  Pressable,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useDrawer } from '../context/DrawerContext';
import { Fonts, ThemeColors, TouchTarget } from '../constants/theme';

export const SidebarDrawer: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { userProfile, setShowDisplayNameModal, logout } = useAuth();
  const { isDrawerOpen, closeDrawer } = useDrawer();

  const slideAnim = useRef(new Animated.Value(-340)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isDrawerOpen) {
      slideAnim.setValue(-340);
      fadeAnim.setValue(0);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isDrawerOpen]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -340,
        duration: 200,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      closeDrawer();
    });
  };

  if (!isDrawerOpen) return null;

  const displayName = userProfile?.display_name || userProfile?.username || 'Learner';
  const email = userProfile?.email || 'admin@couiz.app';
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const navItems = [
    { name: 'Dashboard', route: '/', icon: 'grid' as const },
    { name: 'Code Snippets Library', route: '/explore', icon: 'code' as const },
  ];

  const handleNavigate = (route: string) => {
    handleClose();
    router.push(route as any);
  };

  const handleEditProfile = () => {
    handleClose();
    setShowDisplayNameModal(true);
  };

  return (
    <Modal
      visible={isDrawerOpen}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <Animated.View
          style={[
            styles.drawerCard,
            {
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
              {/* Profile Header */}
              <View style={styles.profileSection}>
                <View style={styles.avatarBadge}>
                  <Text style={styles.avatarText}>{avatarInitial}</Text>
                </View>
                <View style={styles.profileTextWrapper}>
                  <Text style={styles.displayName}>{displayName}</Text>
                  <Text style={styles.emailText}>{email}</Text>
                </View>
                <TouchableOpacity onPress={handleClose} style={styles.closeBtn} activeOpacity={0.8}>
                  <Feather name="x" size={20} color={ThemeColors.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Dynamic Stats Row with Vector Icons */}
              <View style={styles.statsRow}>
                <View style={styles.streakBadge}>
                  <Feather name="award" size={14} color={ThemeColors.rustBrown} />
                  <Text style={styles.badgeValue}>
                    {userProfile?.current_streak !== undefined ? `${userProfile.current_streak} Day Streak` : '0 Day Streak'}
                  </Text>
                </View>
                <View style={styles.xpBadge}>
                  <Feather name="zap" size={14} color={ThemeColors.mustardYellow} />
                  <Text style={styles.badgeValue}>
                    {userProfile?.total_xp !== undefined ? `${userProfile.total_xp} XP` : '0 XP'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Navigation Links with Vector Icons */}
              <Text style={styles.sectionHeader}>WORKSPACE NAVIGATION</Text>
              <View style={styles.navList}>
                {navItems.map((item) => {
                  const isActive = pathname === item.route;
                  return (
                    <TouchableOpacity
                      key={item.route}
                      style={[styles.navItem, isActive && styles.navItemActive]}
                      onPress={() => handleNavigate(item.route)}
                      activeOpacity={0.8}
                    >
                      <Feather name={item.icon} size={18} color={isActive ? '#FFFFFF' : ThemeColors.lightGreen} />
                      <Text style={[styles.navText, isActive && styles.navTextActive]}>
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.divider} />

              {/* Preferences & Edit Profile */}
              <TouchableOpacity style={styles.navItem} onPress={handleEditProfile} activeOpacity={0.8}>
                <Feather name="edit-3" size={18} color={ThemeColors.lightGreen} />
                <Text style={styles.navText}>Edit Display Name</Text>
              </TouchableOpacity>

              {/* Requirement 2: Logout button clearing history stack */}
              <TouchableOpacity
                style={[styles.navItem, styles.logoutItem]}
                onPress={() => {
                  handleClose();
                  logout();
                  router.replace('/');
                }}
                activeOpacity={0.8}
              >
                <Feather name="log-out" size={18} color="#FCA5A5" />
                <Text style={[styles.navText, { color: '#FCA5A5', fontFamily: Fonts.headerBold }]}>Sign Out</Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.drawerFooter}>
              <Text style={styles.footerText}>The COuiz Platform</Text>
              <Text style={styles.footerSubtext}>COuiz Design System</Text>
            </View>
          </SafeAreaView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  backdrop: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  },
  drawerCard: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '82%',
    maxWidth: 320,
    backgroundColor: ThemeColors.darkGreen,
    borderRightWidth: 1,
    borderRightColor: ThemeColors.cardBorder,
    paddingHorizontal: 20,
    paddingVertical: 10,
    ...Platform.select({
      web: { boxShadow: '4px 0px 16px rgba(0, 0, 0, 0.5)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 4, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 10,
      },
    }),
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 16,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  avatarBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: ThemeColors.rustBrown,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileTextWrapper: {
    flex: 1,
  },
  displayName: {
    fontSize: 16,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  emailText: {
    fontSize: 12,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
  },
  closeBtn: {
    padding: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: ThemeColors.rustBrownSubtle,
    borderColor: ThemeColors.rustBrown,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 18,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: ThemeColors.mustardYellowSubtle,
    borderColor: ThemeColors.mustardYellow,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 18,
  },
  badgeValue: {
    fontSize: 12,
    fontFamily: Fonts.headerSemiBold,
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: ThemeColors.cardBorder,
    marginVertical: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontFamily: Fonts.headerSemiBold,
    color: ThemeColors.mustardYellow,
    letterSpacing: 1,
    marginBottom: 12,
  },
  navList: {
    gap: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: TouchTarget.paddingVertical - 2,
    paddingHorizontal: TouchTarget.paddingHorizontal - 8,
    borderRadius: TouchTarget.borderRadius - 2,
  },
  navItemActive: {
    backgroundColor: ThemeColors.lightGreen,
  },
  navText: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#E2E8F0',
  },
  navTextActive: {
    color: '#FFFFFF',
    fontFamily: Fonts.bodyBold,
    fontWeight: '700',
  },
  logoutItem: {
    marginTop: 10,
  },
  drawerFooter: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: ThemeColors.cardBorder,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    fontFamily: Fonts.headerSemiBold,
    color: ThemeColors.lightGreen,
  },
  footerSubtext: {
    fontSize: 10,
    fontFamily: Fonts.body,
    color: ThemeColors.textMuted,
    marginTop: 2,
  },
});
