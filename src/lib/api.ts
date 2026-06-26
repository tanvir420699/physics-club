import { supabase } from "@/integrations/supabase/client";

export type HeroSettings = {
  eyebrow: string; title: string; subtitle: string; founded: string; description: string;
};
export type ContactSettings = {
  address: string; email: string; facebook: string; meeting: string; map_query: string;
};
export type FooterSettings = { tagline: string; copyright: string };
export type ActivistSector = {
  key: "debate" | "football" | "cricket" | "gaming";
  icon: string; title: string; subtitle: string; tagline: string;
};

export async function getSetting<T>(key: string): Promise<T | null> {
  const { data } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
  return (data?.value as T) ?? null;
}

export async function setSetting(key: string, value: unknown) {
  return supabase.from("site_settings").upsert({ key, value: value as never, updated_at: new Date().toISOString() });
}

const sb = supabase as unknown as {
  from: (t: string) => {
    select: (q: string, o?: { count?: "exact"; head?: boolean }) => Promise<{ data: unknown; error: unknown; count: number | null }>;
    insert: (v: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
    delete: () => { eq: (c: string, v: unknown) => { eq: (c: string, v: unknown) => Promise<{ error: { message: string } | null }> } };
    update: (v: Record<string, unknown>) => { eq: (c: string, v: unknown) => Promise<{ error: { message: string } | null }> };
  };
};

export const tables = {
  about: () => supabase.from("about_cards").select("*").order("sort_order"),
  members: () => supabase.from("members").select("*").order("sort_order").order("name"),
  achievements: () => supabase.from("achievements").select("*").order("date", { ascending: false }),
  ongoing: () => supabase.from("ongoing_activities").select("*").order("sort_order"),
  future: () => supabase.from("future_plans").select("*").order("sort_order"),
  fund: () => supabase.from("fund_entries").select("*").order("entry_date", { ascending: false }),
  notices: () => supabase.from("notices").select("*").order("pinned", { ascending: false }).order("notice_date", { ascending: false }),
  events: () => supabase.from("events").select("*").order("event_date"),
  gallery: () => supabase.from("gallery_items").select("*").order("created_at", { ascending: false }),
  activistPosts: () => supabase.from("activist_posts").select("*").order("created_at", { ascending: false }),
  messages: () => supabase.from("contact_messages").select("*").order("created_at", { ascending: false }),
  rsvps: () => sb.from("event_rsvps").select("event_id,user_id"),
  reactions: () => sb.from("notice_reactions").select("notice_id,user_id,emoji"),
};

export async function toggleRsvp(eventId: string, userId: string, going: boolean) {
  if (going) {
    return sb.from("event_rsvps").delete().eq("event_id", eventId).eq("user_id", userId);
  }
  return sb.from("event_rsvps").insert({ event_id: eventId, user_id: userId });
}

export async function toggleReaction(noticeId: string, userId: string, reacted: boolean) {
  if (reacted) {
    return sb.from("notice_reactions").delete().eq("notice_id", noticeId).eq("user_id", userId);
  }
  return sb.from("notice_reactions").insert({ notice_id: noticeId, user_id: userId, emoji: "👍" });
}
