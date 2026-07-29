import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';
import { UserProfile } from '../types/api';

interface AuthContextType {
  userProfile: UserProfile | null;
  loading: boolean;
  showDisplayNameModal: boolean;
  setShowDisplayNameModal: (show: boolean) => void;
  updateDisplayName: (name: string) => Promise<UserProfile>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showDisplayNameModal, setShowDisplayNameModal] = useState<boolean>(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);

      // Trigger first-time login modal if display name is null or empty
      if (!profile.display_name || profile.display_name.trim() === '') {
        setShowDisplayNameModal(true);
      }
    } catch (err) {
      console.warn('[AuthContext] Unable to fetch user profile from API:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateDisplayName = async (name: string): Promise<UserProfile> => {
    const updated = await apiService.updateUserProfile({ display_name: name });
    setUserProfile(updated);
    setShowDisplayNameModal(false);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        userProfile,
        loading,
        showDisplayNameModal,
        setShowDisplayNameModal,
        updateDisplayName,
        refreshProfile: fetchProfile,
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
