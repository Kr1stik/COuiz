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
import { useRouter, usePathname } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useDrawer } from '../context/DrawerContext';
import { Fonts } from '../constants/theme';

export const SidebarDrawer: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { userProfile, setShowDisplayNameModal } = useAuth();
  const { isDrawerOpen, closeDrawer } = useDrawer();

  // 60 FPS Native Driver Animation values for Left-to-Right Overlay Slide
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
  const email = userProfile?.email || 'demo@couiz.app';
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const navItems = [
    { name: 'Dashboard', route: '/' },
    { name: 'Code Snippets', route: '/explore' },
    { name: 'AI Explanations', route: '/explanation' },
    { name: 'Quiz Generator', route: '/quiz' },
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
        {/* Backdrop Press Area to Close Overlay */}
        <Pressable style={styles.backdrop} onPress={handleClose} />

        {/* Left Slide-out Sidebar Drawer Window */}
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
              </View>

              {/* Dynamic Stats Row */}
              <View style={styles.statsRow}>
                <View style={styles.streakBadge}>
                  <Text style={styles.badgeValue}>
                    {userProfile?.current_streak !== undefined ? `${userProfile.current_streak} Day Streak` : '0 Day Streak'}
                  </Text>
                </View>
                <View style={styles.xpBadge}>
                  <Text style={styles.badgeValue}>
                    {userProfile?.total_xp !== undefined ? `${userProfile.total_xp} XP` : '0 XP'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Feature Navigation Links */}
              <Text style={styles.sectionHeader}>NAVIGATION</Text>
              <View style={styles.navList}>
                {navItems.map((item) => {
                  const isActive = pathname === item.route;
                  return (
                    <TouchableOpacity
                      key={item.route}
                      style={[styles.navItem, isActive && styles.navItemActive]}
                      onPress={() => handleNavigate(item.route)}
                    >
                      <Text style={[styles.navText, isActive && styles.navTextActive]}>
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.divider} />

              {/* Settings / Profile Action */}
              <TouchableOpacity style={styles.navItem} onPress={handleEditProfile}>
                <Text style={styles.navText}>Edit Display Name</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Drawer Footer */}
            <View style={styles.drawerFooter}>
              <Text style={styles.footerText}>The COuiz Project</Text>
              <Text style={styles.footerSubtext}>Full-Stack AI Platform</Text>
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
    backgroundColor: '#161616',
    borderRightWidth: 1,
    borderRightColor: '#2A2A2A',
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
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#985430',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileTextWrapper: {
    flex: 1,
  },
  displayName: {
    fontSize: 17,
    fontFamily: Fonts.header,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  emailText: {
    fontSize: 12,
    fontFamily: Fonts.body,
    color: '#94A3B8',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  streakBadge: {
    backgroundColor: 'rgba(152, 84, 48, 0.2)',
    borderColor: '#985430',
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  xpBadge: {
    backgroundColor: 'rgba(89, 134, 49, 0.2)',
    borderColor: '#598631',
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  badgeValue: {
    fontSize: 11,
    fontFamily: Fonts.headerSemiBold,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: '#2A2A2A',
    marginVertical: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontFamily: Fonts.headerSemiBold,
    fontWeight: '600',
    color: '#3797C9',
    letterSpacing: 1,
    marginBottom: 12,
  },
  navList: {
    gap: 4,
  },
  navItem: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  navItemActive: {
    backgroundColor: '#598631',
  },
  navText: {
    fontSize: 15,
    fontFamily: Fonts.body,
    color: '#CBD5E1',
  },
  navTextActive: {
    color: '#FFFFFF',
    fontFamily: Fonts.bodyBold,
    fontWeight: '700',
  },
  drawerFooter: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    fontFamily: Fonts.headerSemiBold,
    color: '#64748B',
  },
  footerSubtext: {
    fontSize: 10,
    fontFamily: Fonts.body,
    color: '#475569',
    marginTop: 2,
  },
});
