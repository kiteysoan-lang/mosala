import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configurationError: string | null;
  passwordRecovery: boolean;
  isAdmin: () => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (destination: string, forRegistration?: boolean) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    metadata: { first_name: string; last_name: string; phone: string }
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getSupabaseClient() {
  if (!supabase) {
    throw new Error('Supabase n’est pas configuré. Vérifiez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

function getSafeDestination(destination: string) {
  return destination.startsWith('/') && !destination.startsWith('//') && !destination.includes('\\')
    ? destination
    : '/client';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [configurationError, setConfigurationError] = useState<string | null>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setConfigurationError('Supabase n’est pas configuré. Vérifiez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY.');
      setLoading(false);
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (active) {
        setSession(nextSession);
        if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
        if (event === 'SIGNED_OUT') setPasswordRecovery(false);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setConfigurationError(error.message);
      setSession(data.session);
      setLoading(false);
    }).catch((error: unknown) => {
      if (!active) return;
      setConfigurationError(error instanceof Error ? error.message : 'Impossible de vérifier la session Supabase.');
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    loading,
    configurationError,
    passwordRecovery,
    isAdmin: async () => {
      const { data, error } = await getSupabaseClient().rpc('is_admin');
      if (error) throw error;
      return data;
    },
    signIn: async (email, password) => {
      const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
      if (error) throw error;
      setSession(data.session);
    },
    signInWithGoogle: async (destination, forRegistration = false) => {
      const client = getSupabaseClient();
      if (forRegistration) {
        const { data: registrationOpen, error } = await client.rpc('is_registration_open');
        if (error) throw error;
        if (!registrationOpen) throw new Error('Les inscriptions sont temporairement fermées.');
      }

      const callback = new URL('/auth/callback', window.location.origin);
      callback.searchParams.set('next', getSafeDestination(destination));
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: callback.toString() },
      });
      if (error) throw error;
    },
    signUp: async (email, password, metadata) => {
      const client = getSupabaseClient();
      const { data: registrationOpen, error: settingsError } = await client.rpc('is_registration_open');
      if (settingsError) throw settingsError;
      if (!registrationOpen) throw new Error('Les inscriptions sont temporairement fermées.');
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: metadata },
      });
      if (error) throw error;
      if (data.session) setSession(data.session);
      return { needsEmailConfirmation: !data.session };
    },
    signOut: async () => {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) throw error;
      setSession(null);
    },
    resetPassword: async (email) => {
      const client = getSupabaseClient();
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
    },
    updatePassword: async (password) => {
      const { error } = await getSupabaseClient().auth.updateUser({ password });
      if (error) throw error;
      setPasswordRecovery(false);
    },
  }), [session, loading, configurationError, passwordRecovery]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans AuthProvider.');
  return context;
}
