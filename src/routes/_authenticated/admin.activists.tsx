import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageShell, FormModal, type FieldDef } from "@/components/admin/crud";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/activists")({
  component: ActivistAdmin,
});

type Post = { id: string; sector: string; body: string | null; photos: string[]; created_at: string };

const SECTORS = [
  { key: "debate", label: "বিতর্ক সমিতি", icon: "🎤" },
  { key: "football", label: "ফুটবল", icon: "⚽" },
  { key: "cricket", label: "ক্রিকেট", icon: "🏏" },
  { key: "gaming", label: "গেমিং", icon: "🎮" },
] as const;

const fields: FieldDef[] = [
  { name: "sector", label: "সেক্টর", type: "select", options: SECTORS.map(s => s.key), required: true },
  { name: "body", label: "পোস্টের বিষয়বস্তু", type: "textarea", rows: 4 },
  { name: "photos_csv", label: "ছবির URL (কমা দিয়ে আলাদা)", type: "textarea", rows: 3, placeholder: "https://...jpg, https://...png" },
];

function ActivistAdmin() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<(Post & { photos_csv?: string }) | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const load = async () => {
    const { data } = await supabase.from("activist_posts").select("*").order("created_at", { ascending: false });
    setPosts((data as Post[]) ?? []);
  };
  useEffect(() => { load(); }, []);

  const save = async (v: Record<string, unknown>) => {
    const photos = ((v.photos_csv as string) ?? "").split(",").map(s => s.trim()).filter(Boolean);
    const payload = { sector: v.sector as string, body: (v.body as string) || null, photos };
    if (editing?.id) {
      const { error } = await supabase.from("activist_posts").update(payload).eq("id", editing.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from("activist_posts").insert(payload);
      if (error) throw new Error(error.message);
    }
    toast.success("সংরক্ষিত হয়েছে");
    await load();
  };

  const del = async (id: string) => {
    if (!confirm("পোস্টটি মুছে ফেলবেন?")) return;
    await supabase.from("activist_posts").delete().eq("id", id);
    toast.success("মুছে ফেলা হয়েছে");
    load();
  };

  const filtered = filter === "all" ? posts : posts.filter(p => p.sector === filter);

  return (
    <AdminPageShell
      title="ক্লাব অ্যাক্টিভিস্ট পোস্ট"
      subtitle="বিতর্ক, খেলাধুলা ও গেমিং বিভাগের পোস্ট ও আপডেট"
      headerExtra={
        <button onClick={() => { setEditing(null); setOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy text-cream text-sm font-medium hover:bg-navy-deep shadow-card">
          <Plus className="w-4 h-4" /> নতুন পোস্ট
        </button>
      }
    >
      <div className="flex flex-wrap gap-2 mb-5">
        <button onClick={() => setFilter("all")} className={`px-3 py-1.5 rounded-full text-sm border ${filter === "all" ? "bg-navy text-cream border-navy" : "border-border"}`}>সব</button>
        {SECTORS.map(s => (
          <button key={s.key} onClick={() => setFilter(s.key)} className={`px-3 py-1.5 rounded-full text-sm border ${filter === s.key ? "bg-navy text-cream border-navy" : "border-border"}`}>
            {s.icon} {s.label}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {filtered.length === 0 && <p className="col-span-full text-center text-muted-foreground py-10">এখনো কোনো পোস্ট নেই।</p>}
        {filtered.map(p => {
          const sec = SECTORS.find(s => s.key === p.sector);
          return (
            <div key={p.id} className="p-5 rounded-2xl bg-card border border-border shadow-card">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs px-2 py-1 rounded-full bg-secondary text-navy font-medium">{sec?.icon} {sec?.label}</span>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing({ ...p, photos_csv: p.photos.join(", ") }); setOpen(true); }} className="text-xs px-2 py-1 rounded-md hover:bg-secondary">সম্পাদনা</button>
                  <button onClick={() => del(p.id)} className="text-xs px-2 py-1 rounded-md hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              {p.body && <p className="text-sm text-foreground mb-3">{p.body}</p>}
              {p.photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {p.photos.map((u, i) => <img key={i} src={u} alt="" className="w-full h-20 object-cover rounded-md" />)}
                </div>
              )}
              <div className="text-xs text-muted-foreground mt-3">{new Date(p.created_at).toLocaleString("bn-BD")}</div>
            </div>
          );
        })}
      </div>
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "পোস্ট সম্পাদনা" : "নতুন পোস্ট"}
        fields={fields}
        initial={editing ?? { sector: "debate", body: "", photos_csv: "" }}
        onSave={save}
      />
    </AdminPageShell>
  );
}
