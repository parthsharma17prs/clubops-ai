import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth as useClerkAuth } from '@clerk/clerk-react';
import { User } from '../types/index.js';
import { api } from '../services/api.js';
import { IS_CLERK_ENABLED } from '../lib/clerk.js';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  clerkEnabled: boolean;
  login: (email: string, pass: string) => Promise<void>;
  syncClerkToken: (clerkToken: string, adminInviteKey?: string) => Promise<any>;
  clerkDemoLogin: (data: {
    provider: 'GOOGLE' | 'CLERK';
    mode: 'LOGIN' | 'SIGNUP';
    email?: string;
    password?: string;
    name?: string;
    adminInviteKey?: string;
  }) => Promise<any>;
  verifyOtpAndLogin: (identifier: string, code: string, type: 'EMAIL_VERIFY' | 'MOBILE_VERIFY' | 'LOGIN') => Promise<void>;
  register: (data: any) => Promise<any>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ClerkSessionBridge: React.FC<{
  hasLocalToken: boolean;
  onSyncToken: (token: string) => Promise<any>;
  onRegisterSignOut: (fn: (() => Promise<void>) | null) => void;
}> = ({ hasLocalToken, onSyncToken, onRegisterSignOut }) => {
  const { isSignedIn, getToken, signOut } = useClerkAuth();

  useEffect(() => {
    onRegisterSignOut(() => signOut());
    return () => onRegisterSignOut(null);
  }, [signOut, onRegisterSignOut]);

  useEffect(() => {
    if (!isSignedIn || hasLocalToken) return;
    let cancelled = false;
    (async () => {
      try {
        const clerkToken = await getToken();
        if (clerkToken && !cancelled) {
          await onSyncToken(clerkToken);
        }
      } catch (err) {
        console.error('[ClerkBridge] Sync failed:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, hasLocalToken, getToken, onSyncToken]);

  return null;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('clubops_token'));
  const [isLoading, setIsLoading] = useState(true);
  const [clerkSignOutFn, setClerkSignOutFn] = useState<(() => Promise<void>) | null>(null);

  const registerSignOut = useCallback((fn: (() => Promise<void>) | null) => {
    setClerkSignOutFn(() => fn);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('clubops_token');
    setToken(null);
    setUser(null);
    if (clerkSignOutFn) {
      clerkSignOutFn().catch(() => {});
    }
  }, [clerkSignOutFn]);

  const refreshUser = useCallback(async () => {
    try {
      if (token) {
        const profile: any = await api.getMe();
        setUser(profile);
      }
    } catch {
      localStorage.removeItem('clubops_token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setIsLoading(false);
    }
  }, [token, refreshUser]);

  const login = async (email: string, pass: string) => {
    const res: any = await api.login({ email, password: pass });
    localStorage.setItem('clubops_token', res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
  };

  const syncClerkToken = useCallback(async (clerkToken: string, adminInviteKey?: string) => {
    const res: any = await api.clerkSync(clerkToken, adminInviteKey);
    localStorage.setItem('clubops_token', res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
    return res;
  }, []);

  const clerkDemoLogin = useCallback(
    async (data: {
      provider: 'GOOGLE' | 'CLERK';
      mode: 'LOGIN' | 'SIGNUP';
      email?: string;
      password?: string;
      name?: string;
      adminInviteKey?: string;
    }) => {
      const res: any = await api.clerkDemoAuth(data);
      localStorage.setItem('clubops_token', res.accessToken);
      setToken(res.accessToken);
      setUser(res.user);
      return res;
    },
    []
  );

  const verifyOtpAndLogin = async (identifier: string, code: string, type: 'EMAIL_VERIFY' | 'MOBILE_VERIFY' | 'LOGIN') => {
    const res: any = await api.verifyOtp({ identifier, code, type });
    localStorage.setItem('clubops_token', res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
  };

  const register = async (data: any) => {
    return await api.register(data);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        clerkEnabled: IS_CLERK_ENABLED,
        login,
        syncClerkToken,
        clerkDemoLogin,
        verifyOtpAndLogin,
        register,
        logout,
        refreshUser,
      }}
    >
      {IS_CLERK_ENABLED && (
        <ClerkSessionBridge
          hasLocalToken={Boolean(token)}
          onSyncToken={syncClerkToken}
          onRegisterSignOut={registerSignOut}
        />
      )}
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
