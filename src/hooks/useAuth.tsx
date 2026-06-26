import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, getProfile } from '@/lib/supabase';
import { getScope } from '@/lib/rbac';
import type { SessionUser, UserRole } from '@/types/database';

interface TenantState {
  stateId: string;   // 'all' for national
  zoneId:  string | null;
}

interface AuthCtx {
  user:          SessionUser | null;
  loading:       boolean;
  tenant:        TenantState;
  scopeLabel:    string;
  setTenant:     (t: TenantState) => void;
  signIn:        (email: string, password: string) => Promise<{ error?: string }>;
  signUp:        (email: string, password: string, meta: Record<string, string>) => Promise<{ error?: string }>;
  signOut:       () => Promise<void>;
}

const AuthContext = createContext<AuthCtx | null>(null);

function deriveTenant(user: SessionUser): TenantState {
  const scope = getScope(user.role);
  if (scope === 'national') return { stateId: 'all', zoneId: null };
  if (scope === 'state')    return { stateId: user.stateId ?? 'oyo', zoneId: null };
  return { stateId: user.stateId ?? 'oyo', zoneId: user.zoneId ?? null };
}

function buildScopeLabel(tenant: TenantState): string {
  const { stateId, zoneId } = tenant;
  if (stateId === 'all') return 'National (all states)';
  const stateName = stateId.charAt(0).toUpperCase() + stateId.slice(1) + ' State';
  if (zoneId) return `${stateName} › ${zoneId.charAt(0).toUpperCase() + zoneId.slice(1)} Zone`;
  return stateName;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]       = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [tenant, setTenant]   = useState<TenantState>({ stateId: 'oyo', zoneId: null });

  async function hydrateUser(supaUser: User) {
    const { data: profile } = await getProfile(supaUser.id);
    const sessionUser: SessionUser = {
      id:      supaUser.id,
      email:   supaUser.email ?? '',
      name:    profile?.full_name ?? supaUser.email ?? '',
      role:    (profile?.role as UserRole) ?? 'member',
      scope:   getScope((profile?.role as UserRole) ?? 'member'),
      stateId: profile?.state_id ?? 'oyo',
      zoneId:  profile?.zone_id  ?? null,
      bizId:   profile?.biz_id   ?? null,
    };
    setUser(sessionUser);
    setTenant(deriveTenant(sessionUser));
  }

  useEffect(() => {
    // Restore session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) hydrateUser(session.user).finally(() => setLoading(false));
      else setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) await hydrateUser(session.user);
      if (event === 'SIGNED_OUT') { setUser(null); setTenant({ stateId: 'oyo', zoneId: null }); }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? { error: error.message } : {};
  }, []);

  const signUp = useCallback(async (email: string, password: string, meta: Record<string, string>) => {
    const { error } = await supabase.auth.signUp({ email, password, options: { data: meta } });
    return error ? { error: error.message } : {};
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value: AuthCtx = {
    user, loading, tenant, scopeLabel: buildScopeLabel(tenant),
    setTenant, signIn, signUp, signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
