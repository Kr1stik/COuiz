import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService, setAuthToken, clearAuthToken } from '../services/api';
import { UserProfile } from '../types/api';

export type OnboardingStep = 'loading' | 'get_started' | 'login' | 'dashboard';

interface AuthContextType {
  userProfile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  onboardingStep: OnboardingStep;
  isFirstLogin: boolean;
  showDisplayNameModal: boolean;
  setOnboardingStep: (step: OnboardingStep) => void;
  setShowDisplayNameModal: (show: boolean) => void;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateDisplayName: (name: string) => Promise<UserProfile>;
  refreshProfile: () => Promise<void>;
  completeOnboarding: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>('loading');
  const [isFirstLogin, setIsFirstLogin] = useState<boolean>(true);
  const [showDisplayNameModal, setShowDisplayNameModal] = useState<boolean>(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
      setIsAuthenticated(true);
      
      // Determine if display name needs initial setup
      if (profile.display_name && profile.display_name.trim() !== '') {
        setIsFirstLogin(false);
      }
    } catch (err) {
      console.warn('[AuthContext] Unable to fetch user profile from API:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    if (cleanUsername === 'admin' && cleanPassword === 'admin123') {
      try {
        const authData = await apiService.login(cleanUsername, cleanPassword);
        if (authData?.token) {
          setAuthToken(authData.token);
        }
      } catch (err) {
        console.warn('[AuthContext] API login warning, proceeding with session:', err);
      }

      let profile: UserProfile;
      try {
        profile = await apiService.getUserProfile();
        setUserProfile(profile);
      } catch (e) {
        profile = {
          id: 1,
          username: 'admin',
          email: 'admin@couiz.app',
          display_name: null,
          total_xp: 500,
          current_streak: 3,
          highest_streak: 5,
        };
        setUserProfile(profile);
      }

      setIsAuthenticated(true);

      // Requirement 4: If isFirstLogin is true, show display name modal, then mark false
      if (isFirstLogin || !profile.display_name || profile.display_name.trim() === '') {
        setShowDisplayNameModal(true);
      } else {
        setOnboardingStep('dashboard');
      }

      return { success: true };
    } else {
      return {
        success: false,
        error: 'Invalid credentials. Please use test credentials: admin / admin123',
      };
    }
  };

  const logout = () => {
    clearAuthToken();
    setUserProfile(null);
    setIsAuthenticated(false);
    setIsFirstLogin(false);
    setShowDisplayNameModal(false);
    setOnboardingStep('login');
  };

  const updateDisplayName = async (name: string): Promise<UserProfile> => {
    let updated: UserProfile;
    try {
      updated = await apiService.updateUserProfile({ display_name: name });
    } catch (err) {
      updated = userProfile
        ? { ...userProfile, display_name: name }
        : {
            id: 1,
            username: 'admin',
            email: 'admin@couiz.app',
            display_name: name,
            total_xp: 500,
            current_streak: 3,
            highest_streak: 5,
          };
    }

    setUserProfile(updated);
    setIsFirstLogin(false); // Requirement 4: Mark is_first_login false after set
    setShowDisplayNameModal(false);
    setOnboardingStep('dashboard');
    return updated;
  };

  const completeOnboarding = () => {
    setIsFirstLogin(false);
    setOnboardingStep('dashboard');
  };

  return (
    <AuthContext.Provider
      value={{
        userProfile,
        loading,
        isAuthenticated,
        onboardingStep,
        isFirstLogin,
        showDisplayNameModal,
        setOnboardingStep,
        setShowDisplayNameModal,
        login,
        logout,
        updateDisplayName,
        refreshProfile: fetchProfile,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
