import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { DEMO_USER_PROFILE } from '@/data/demoData';
import { PrivacyLevel, UserProfile } from '@/types';
import { generateId, generateInviteCode } from '@/lib/utils';

const LOCAL_SESSION_KEY = 'paths_crossed_local_user_v1';
const DEMO_MODE_KEY = 'paths_crossed_demo_active_v1';
const LOCAL_USERS_DB_KEY = 'paths_crossed_local_accounts_v1';

interface LocalAccountRecord {
  id: string;
  email: string;
  password: string;
  profile: UserProfile;
}

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isDemoMode: boolean;
  isSupabaseAuth: boolean;
  signUp: (input: {
    email: string;
    password: string;
    fullName: string;
    username: string;
  }) => Promise<{ error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  enterDemoMode: () => void;
  updateProfile: (patch: {
    full_name?: string;
    username?: string;
    bio?: string;
    privacy_level?: PrivacyLevel;
  }) => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_DB_KEY);
    return raw ? (JSON.parse(raw) as LocalAccountRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: LocalAccountRecord[]) {
  localStorage.setItem(LOCAL_USERS_DB_KEY, JSON.stringify(accounts));
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const loadSupabaseProfile = useCallback(async (userId: string, email?: string) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (data && !error) {
      return data as UserProfile;
    }

    // Create fallback profile row if trigger hasn't run yet
    const fallbackUsername =
      (email?.split('@')[0] || 'traveler').replace(/[^a-zA-Z0-9_]/g, '_') +
      '_' +
      userId.slice(0, 4);

    const newProfile: UserProfile = {
      id: userId,
      username: fallbackUsername,
      full_name: email?.split('@')[0] || 'Traveler',
      privacy_level: 'connections_only',
      invite_code: generateInviteCode(fallbackUsername),
      created_at: new Date().toISOString(),
    };

    await supabase.from('profiles').upsert({
      id: newProfile.id,
      username: newProfile.username,
      full_name: newProfile.full_name,
      privacy_level: newProfile.privacy_level,
      invite_code: newProfile.invite_code,
    });

    return newProfile;
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      // Check demo flag first
      if (localStorage.getItem(DEMO_MODE_KEY) === 'true') {
        if (mounted) {
          setUser(DEMO_USER_PROFILE);
          setIsDemoMode(true);
          setIsLoading(false);
        }
        return;
      }

      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user && mounted) {
          const profile = await loadSupabaseProfile(session.user.id, session.user.email);
          setUser(profile);
          setIsDemoMode(false);
        }

        const { data: listener } = supabase.auth.onAuthStateChange(
          async (_event, session) => {
            if (!mounted) return;
            if (session?.user) {
              localStorage.removeItem(DEMO_MODE_KEY);
              const profile = await loadSupabaseProfile(
                session.user.id,
                session.user.email
              );
              setUser(profile);
              setIsDemoMode(false);
            } else if (localStorage.getItem(DEMO_MODE_KEY) !== 'true') {
              setUser(null);
            }
          }
        );

        if (mounted) setIsLoading(false);
        return () => {
          listener.subscription.unsubscribe();
        };
      } else {
        // Local development fallback session
        try {
          const saved = localStorage.getItem(LOCAL_SESSION_KEY);
          if (saved && mounted) {
            setUser(JSON.parse(saved) as UserProfile);
          }
        } catch {
          // ignore
        }
        if (mounted) setIsLoading(false);
      }
    }

    init();
    return () => {
      mounted = false;
    };
  }, [loadSupabaseProfile]);

  const enterDemoMode = useCallback(() => {
    localStorage.setItem(DEMO_MODE_KEY, 'true');
    setUser(DEMO_USER_PROFILE);
    setIsDemoMode(true);
  }, []);

  const signUp = useCallback(
    async ({
      email,
      password,
      fullName,
      username,
    }: {
      email: string;
      password: string;
      fullName: string;
      username: string;
    }): Promise<{ error?: string }> => {
      localStorage.removeItem(DEMO_MODE_KEY);
      setIsDemoMode(false);

      const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
      if (cleanUsername.length < 3) {
        return { error: 'Username must be at least 3 letters/numbers.' };
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              username: cleanUsername,
            },
          },
        });
        if (error) return { error: error.message };
        if (data.user && data.session) {
          const profile = await loadSupabaseProfile(data.user.id, data.user.email);
          setUser(profile);
        } else if (data.user && !data.session) {
          return {
            error:
              'Account created! Please check your email to confirm your address before signing in.',
          };
        }
        return {};
      }

      // Local fallback mode
      const accounts = readLocalAccounts();
      if (accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) {
        return { error: 'An account with this email already exists.' };
      }
      if (accounts.some((a) => a.profile.username === cleanUsername)) {
        return { error: 'That username is already taken.' };
      }

      const profile: UserProfile = {
        id: generateId('user'),
        username: cleanUsername,
        full_name: fullName.trim(),
        privacy_level: 'connections_only',
        invite_code: generateInviteCode(cleanUsername),
        created_at: new Date().toISOString(),
        is_demo: false,
      };

      accounts.push({
        id: profile.id,
        email: email.trim().toLowerCase(),
        password,
        profile,
      });
      writeLocalAccounts(accounts);
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
      setUser(profile);
      return {};
    },
    [loadSupabaseProfile]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error?: string }> => {
      localStorage.removeItem(DEMO_MODE_KEY);
      setIsDemoMode(false);

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) return { error: error.message };
        if (data.user) {
          const profile = await loadSupabaseProfile(data.user.id, data.user.email);
          setUser(profile);
        }
        return {};
      }

      const accounts = readLocalAccounts();
      const match = accounts.find(
        (a) =>
          a.email.toLowerCase() === email.trim().toLowerCase() &&
          a.password === password
      );
      if (!match) {
        return {
          error:
            'Invalid email or password. Sign up for a local account or click "Try Demo" to explore immediately.',
        };
      }
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(match.profile));
      setUser(match.profile);
      return {};
    },
    [loadSupabaseProfile]
  );

  const signInWithGoogle = useCallback(async (): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error:
          'Google OAuth requires Supabase credentials in .env. Use email signup or Demo Mode in development.',
      };
    }
    const redirectTo = `${window.location.origin}/dashboard`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem(DEMO_MODE_KEY);
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setIsDemoMode(false);
    setUser(null);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
  }, []);

  const updateProfile = useCallback(
    async (patch: {
      full_name?: string;
      username?: string;
      bio?: string;
      privacy_level?: PrivacyLevel;
    }): Promise<{ error?: string }> => {
      if (!user) return { error: 'Not signed in.' };

      const updated: UserProfile = {
        ...user,
        ...patch,
      };

      if (!isDemoMode && isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: updated.full_name,
            username: updated.username,
            bio: updated.bio,
            privacy_level: updated.privacy_level,
          })
          .eq('id', user.id);
        if (error) return { error: error.message };
      } else if (!isDemoMode) {
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updated));
        const accounts = readLocalAccounts();
        const idx = accounts.findIndex((a) => a.id === user.id);
        if (idx >= 0) {
          accounts[idx].profile = updated;
          writeLocalAccounts(accounts);
        }
      }

      setUser(updated);
      return {};
    },
    [user, isDemoMode]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isDemoMode,
        isSupabaseAuth: isSupabaseConfigured && !isDemoMode,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        enterDemoMode,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
