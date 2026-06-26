import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageShell } from "@/components/admin/crud";
import { toast } from "sonner";
import { Check, X, Shield, ShieldOff, Trash2, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({ meta: [{ title: "নিবন্ধিত ইউজার | অ্যাডমিন" }] }),
  component: UsersAdmin,
});

type Profile = {
  id: string;
  display_name: string | null;
  full_name: string | null;
  username: string | null;
  phone: string | null;
  member_role: string | null;
  session: string | null;
  year: string | null;
  roll: string | null;
  reason: string | null;
  avatar_url: string | null;
  bio: string | null;
  is_approved: boolean | null;
  created_at: string;
};

type Role = { user_id: string; role: "admin" | "moderator" | "user" };

function UsersAdmin() {
  const [rows, setRows] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState<Profile | null>(null);

  const load = async () => {
    setLoading(true);
    const db = supabase as unknown as { from: (t: string) => { select: (s: string) => { order: (c: string, o: { ascending: boolean }) => Promise<{ data: unknown; error: { message: string } | null }> } } };
    const [{ data: p, error: pe }, { data: r, error: re }] = await Promise.all([
      db.from("profiles").select("*").order("created_at", { ascending: false }),
      db.from("user_roles").select("user_id,role").order("user_id", { ascending: true }),
    ]);
    if (pe) toast.error(pe.message);
    if (re) toast.error(re.message);
    setRows((p as Profile[] | null) ?? []);
    const map: Record<string, string[]> = {};
    ((r as Role[] | null) ?? []).forEach(x => { (map[x.user_id] ||= []).push(x.role); });
    setRoles(map);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const toggleApprove = async (u: Profile) => {
    const db = supabase as unknown as { from: (t: string) => { update: (v: Record<string, unknown>) => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> } } };
    const { error } = await db.from("profiles").update({ is_approved: !u.is_approved }).eq("id", u.id);
    if (error) return toast.error(error.message);
    toast.success(!u.is_approved ? "অনুমোদিত" : "অনুমোদন বাতিল");
    load();
  };

  const toggleAdmin = async (u: Profile) => {
    const isAdmin = (roles[u.id] || []).includes("admin");
    const db = supabase as unknown as { from: (t: string) => { insert: (v: Record<string, unknown>) => Promise<{ error: { message: string } | null }>; delete: () => { eq: (c: string, v: string) => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> } } } };
    if (isAdmin) {
      const { error } = await db.from("user_roles").delete().eq("user_id", u.id).eq("role", "admin");
      if (error) return toast.error(error.message);
      toast.success("অ্যাডমিন সরানো হয়েছে");
    } else {
      const { error } = await db.from("user_roles").insert({ user_id: u.id, role: "admin" });
      if (error) return toast.error(error.message);
      toast.success("অ্যাডমিন বানানো হয়েছে");
    }
    load();
  };

  const del = async (u: Profile) => {
    if (!confirm(`${u.full_name || u.display_name} এর প্রোফাইল মুছে ফেলবেন?`)) return;
    const db = supabase as unknown as { from: (t: string) => { delete: () => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> } } };
    const { error } = await db.from("profiles").delete().eq("id", u.id);
    if (error) return toast.error(error.message);
    toast.success("মুছে ফেলা হয়েছে");
    load();
  };

  const filtered = rows.filter(r => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return [r.full_name, r.display_name, r.username, r.roll, r.phone, r.session].some(x => (x ?? "").toLowerCase().includes(s));
  });

  return (
    <AdminPageShell title="নিবন্ধিত ইউজার" subtitle="সকল রেজিস্টার্ড সদস্যের বিস্তারিত ও অনুমোদন">
      <div className="mb-4 flex items-center gap-2 bg-card border border-border rounded-md px-3 py-2 max-w-md">
        <Search className="w-4 h-4 text-muted-foreground" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="নাম / ইউজারনেম / রোল দিয়ে খুঁজুন" className="flex-1 bg-transparent text-sm outline-none" />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">সদস্য</th>
                <th className="px-4 py-3">রোল</th>
                <th className="px-4 py-3">সেশন/বর্ষ</th>
                <th className="px-4 py-3">রোল নং</th>
                <th className="px-4 py-3">ফোন</th>
                <th className="px-4 py-3">স্ট্যাটাস</th>
                <th className="px-4 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">লোড হচ্ছে...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">কোনো ইউজার নেই।</td></tr>
              ) : filtered.map(u => {
                const isAdmin = (roles[u.id] || []).includes("admin");
                return (
                  <tr key={u.id} className="border-t border-border/60 hover:bg-secondary/30">
                    <td className="px-4 py-3">
                      <button onClick={() => setDetail(u)} className="flex items-center gap-3 text-left">
                        <div className="w-9 h-9 rounded-full bg-secondary overflow-hidden flex items-center justify-center text-navy font-bold">
                          {u.avatar_url ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover" /> : (u.full_name || u.display_name || "?").slice(0, 1)}
                        </div>
                        <div>
                          <div className="font-medium text-navy">{u.full_name || u.display_name}</div>
                          <div className="text-xs text-muted-foreground">@{u.username || "—"}</div>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3">{u.member_role || "—"}</td>
                    <td className="px-4 py-3">{u.session || "—"} / {u.year || "—"}</td>
                    <td className="px-4 py-3">{u.roll || "—"}</td>
                    <td className="px-4 py-3">{u.phone || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded text-xs ${u.is_approved ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                          {u.is_approved ? "অনুমোদিত" : "অপেক্ষমাণ"}
                        </span>
                        {isAdmin && <span className="inline-flex w-fit items-center gap-1 px-2 py-0.5 rounded text-xs bg-navy text-cream">অ্যাডমিন</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button title={u.is_approved ? "অনুমোদন বাতিল" : "অনুমোদন"} onClick={() => toggleApprove(u)} className="p-1.5 rounded-md hover:bg-secondary text-navy">
                        {u.is_approved ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                      </button>
                      <button title={isAdmin ? "অ্যাডমিন সরান" : "অ্যাডমিন বানান"} onClick={() => toggleAdmin(u)} className="p-1.5 rounded-md hover:bg-secondary text-navy ml-1">
                        {isAdmin ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                      </button>
                      <button title="মুছুন" onClick={() => del(u)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive ml-1"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-deep/60 backdrop-blur-sm" onClick={() => setDetail(null)}>
          <div onClick={e => e.stopPropagation()} className="bg-card rounded-2xl shadow-elegant border border-border w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-border flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-secondary overflow-hidden flex items-center justify-center text-navy font-bold text-xl">
                {detail.avatar_url ? <img src={detail.avatar_url} alt="" className="w-full h-full object-cover" /> : (detail.full_name || "?").slice(0, 1)}
              </div>
              <div>
                <div className="text-lg font-bold text-navy">{detail.full_name || detail.display_name}</div>
                <div className="text-sm text-muted-foreground">@{detail.username}</div>
              </div>
            </div>
            <dl className="p-5 grid grid-cols-2 gap-3 text-sm">
              {[
                ["পূর্ণ নাম", detail.full_name],
                ["ইউজারনেম", detail.username],
                ["ফোন", detail.phone],
                ["রোল", detail.member_role],
                ["সেশন", detail.session],
                ["বর্ষ", detail.year],
                ["রোল নং", detail.roll],
                ["অনুমোদিত", detail.is_approved ? "হ্যাঁ" : "না"],
              ].map(([k, v]) => (
                <div key={k as string}>
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt>
                  <dd className="text-navy">{(v as string) || "—"}</dd>
                </div>
              ))}
              <div className="col-span-2">
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">যোগদানের কারণ</dt>
                <dd className="text-navy whitespace-pre-wrap">{detail.reason || "—"}</dd>
              </div>
              {detail.bio && <div className="col-span-2">
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">বায়ো</dt>
                <dd className="text-navy whitespace-pre-wrap">{detail.bio}</dd>
              </div>}
            </dl>
            <div className="p-4 border-t border-border bg-secondary/30 flex justify-end">
              <button onClick={() => setDetail(null)} className="px-4 py-2 rounded-md bg-navy text-cream text-sm">বন্ধ</button>
            </div>
          </div>
        </div>
      )}
    </AdminPageShell>
  );
}
