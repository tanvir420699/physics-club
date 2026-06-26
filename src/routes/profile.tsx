import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useProfile } from "@/hooks/use-admin";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Save, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import SiteNav from "@/components/site/SiteNav";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "আমার প্রোফাইল | ফিজিক্স ক্লাব" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const { session, profile, loading, reload } = useProfile();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth" });
  }, [loading, session, navigate]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name ?? "");
      setBio(profile.bio ?? "");
      setAvatarUrl(profile.avatar_url ?? "");
    }
  }, [profile]);

  const save = async () => {
    if (!session?.user) return;
    if (!displayName.trim()) { toast.error("নাম দিন"); return; }
    if (displayName.length > 60) { toast.error("নাম খুব বড়"); return; }
    if (bio.length > 500) { toast.error("বায়ো 500 অক্ষরের কম রাখুন"); return; }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: displayName.trim(),
      bio: bio.trim() || null,
      avatar_url: avatarUrl.trim() || null,
    }).eq("id", session.user.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("প্রোফাইল আপডেট হয়েছে");
    reload();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">লোড হচ্ছে...</div>;
  if (!session) return null;

  const initial = (displayName || session.user.email || "U")[0]?.toUpperCase();

  return (
    <div lang="bn" className="min-h-screen bg-cream-deep">
      <SiteNav />
      <main className="max-w-2xl mx-auto px-5 pt-28 pb-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-navy mb-6">
          <ArrowLeft className="w-4 h-4" /> হোমে ফিরুন
        </Link>

        <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden">
          <div className="bg-hero-gradient h-28 relative">
            <div className="absolute -bottom-10 left-7">
              <div className="w-20 h-20 rounded-full ring-4 ring-card bg-gold-gradient flex items-center justify-center text-navy-deep text-3xl font-bold overflow-hidden shadow-gold">
                {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} /> : initial}
              </div>
            </div>
          </div>
          <div className="pt-14 px-7 pb-7">
            <div className="flex items-center gap-2 mb-1">
              <UserIcon className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{session.user.email}</span>
            </div>
            <h1 className="text-2xl font-bold text-navy mb-6">আমার প্রোফাইল</h1>

            <div className="space-y-4">
              <Field label="প্রদর্শন নাম">
                <input value={displayName} onChange={e => setDisplayName(e.target.value)} maxLength={60}
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring" />
              </Field>
              <Field label="অ্যাভাটার URL (ঐচ্ছিক)">
                <input value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="https://..." type="url"
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring" />
              </Field>
              <Field label="বায়ো">
                <textarea value={bio} onChange={e => setBio(e.target.value)} rows={4} maxLength={500} placeholder="নিজের সম্পর্কে কিছু লিখুন..."
                  className="w-full px-3 py-2.5 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring resize-none" />
                <div className="text-xs text-muted-foreground text-right mt-1">{bio.length}/500</div>
              </Field>

              <button onClick={save} disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-navy text-cream font-medium hover:bg-navy-deep disabled:opacity-60 shadow-card">
                <Save className="w-4 h-4" /> {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5 font-semibold">{label}</span>
      {children}
    </label>
  );
}
