import { useEffect, useState, useCallback } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
};

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  return { session, loading };
}

export function useIsAdmin() {
  const { session, loading } = useSession();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (loading) return;
    if (!session?.user) { setIsAdmin(false); setChecking(false); return; }
    supabase.from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => { setIsAdmin(!!data); setChecking(false); });
  }, [session, loading]);
  return { session, isAdmin, loading: loading || checking };
}

export function useProfile() {
  const { session, isAdmin, loading } = useIsAdmin();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pLoading, setPLoading] = useState(true);

  const load = useCallback(async () => {
    if (!session?.user) { setProfile(null); setPLoading(false); return; }
    // Auto-create profile via RPC if missing
    const rpc = supabase.rpc as unknown as (n: string, p?: Record<string, unknown>) => Promise<{ data: Profile | null; error: { message: string } | null }>;
    const { data } = await rpc("ensure_profile", { _display_name: session.user.email?.split("@")[0] ?? null });
    setProfile(data);
    setPLoading(false);
  }, [session]);

  useEffect(() => { if (!loading) load(); }, [loading, load]);

  return { session, isAdmin, profile, loading: loading || pLoading, reload: load };
}
