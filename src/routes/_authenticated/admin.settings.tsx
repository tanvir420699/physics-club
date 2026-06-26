import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getSetting, setSetting, type HeroSettings, type ContactSettings, type FooterSettings, type ActivistSector } from "@/lib/api";
import { AdminPageShell, Field, type FieldDef } from "@/components/admin/crud";
import { Save } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: Settings,
});

function Section<T extends Record<string, unknown>>({ title, settingKey, fields, defaults }: { title: string; settingKey: string; fields: FieldDef[]; defaults: T }) {
  const [v, setV] = useState<T>(defaults);
  const [busy, setBusy] = useState(false);
  useEffect(() => { getSetting<T>(settingKey).then(d => { if (d) setV(d); }); }, [settingKey]);
  const save = async () => {
    setBusy(true);
    const { error } = await setSetting(settingKey, v);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success(`${title} সংরক্ষিত হয়েছে`);
  };
  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-6 mb-6">
      <h3 className="font-bold text-navy text-lg mb-4">{title}</h3>
      <div className="grid md:grid-cols-2 gap-4">
        {fields.map(f => (
          <div key={f.name} className={f.type === "textarea" ? "md:col-span-2" : ""}>
            <Field f={f} value={v[f.name]} onChange={val => setV({ ...v, [f.name]: val })} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <button disabled={busy} onClick={save} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy text-cream text-sm font-medium hover:bg-navy-deep disabled:opacity-60">
          <Save className="w-4 h-4" /> সংরক্ষণ করুন
        </button>
      </div>
    </div>
  );
}

function ActivistsEditor() {
  const [list, setList] = useState<ActivistSector[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { getSetting<ActivistSector[]>("activists").then(d => setList(d ?? [])); }, []);
  const upd = (i: number, k: keyof ActivistSector, v: string) => {
    const next = [...list];
    next[i] = { ...next[i], [k]: v };
    setList(next);
  };
  const save = async () => {
    setBusy(true);
    const { error } = await setSetting("activists", list);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("অ্যাক্টিভিস্ট সেকশন সংরক্ষিত হয়েছে");
  };
  return (
    <div className="bg-card rounded-2xl border border-border shadow-card p-6">
      <h3 className="font-bold text-navy text-lg mb-4">অ্যাক্টিভিস্ট সেক্টর কার্ড</h3>
      <div className="space-y-4">
        {list.map((s, i) => (
          <div key={s.key} className="p-4 rounded-xl border border-border bg-secondary/30 grid md:grid-cols-4 gap-3">
            <Field f={{ name: "icon", label: "আইকন (ইমোজি)" }} value={s.icon} onChange={v => upd(i, "icon", v as string)} />
            <Field f={{ name: "title", label: "শিরোনাম" }} value={s.title} onChange={v => upd(i, "title", v as string)} />
            <Field f={{ name: "subtitle", label: "সাবটাইটেল" }} value={s.subtitle} onChange={v => upd(i, "subtitle", v as string)} />
            <Field f={{ name: "tagline", label: "ট্যাগলাইন" }} value={s.tagline} onChange={v => upd(i, "tagline", v as string)} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <button disabled={busy} onClick={save} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy text-cream text-sm font-medium hover:bg-navy-deep disabled:opacity-60">
          <Save className="w-4 h-4" /> সংরক্ষণ করুন
        </button>
      </div>
    </div>
  );
}

function Settings() {
  return (
    <AdminPageShell title="সাইট সেটিংস" subtitle="হোম পেজের সকল স্ট্যাটিক টেক্সট ও কনফিগারেশন">
      <Section<HeroSettings>
        title="হিরো সেকশন"
        settingKey="hero"
        fields={[
          { name: "eyebrow", label: "উপরের টেক্সট (eyebrow)" },
          { name: "title", label: "শিরোনাম" },
          { name: "subtitle", label: "ইংরেজি সাবটাইটেল" },
          { name: "founded", label: "প্রতিষ্ঠার সাল" },
          { name: "description", label: "বিবরণ", type: "textarea", rows: 3 },
        ]}
        defaults={{ eyebrow: "", title: "", subtitle: "", founded: "", description: "" }}
      />
      <Section<ContactSettings>
        title="যোগাযোগ তথ্য"
        settingKey="contact"
        fields={[
          { name: "address", label: "ঠিকানা", type: "textarea", rows: 3 },
          { name: "email", label: "ইমেইল" },
          { name: "facebook", label: "ফেসবুক লিঙ্ক", type: "url" },
          { name: "meeting", label: "সভার সময়" },
          { name: "map_query", label: "Google Maps সার্চ টেক্সট" },
        ]}
        defaults={{ address: "", email: "", facebook: "", meeting: "", map_query: "" }}
      />
      <Section<FooterSettings>
        title="ফুটার"
        settingKey="footer"
        fields={[
          { name: "tagline", label: "ট্যাগলাইন", type: "textarea", rows: 2 },
          { name: "copyright", label: "কপিরাইট লাইন" },
        ]}
        defaults={{ tagline: "", copyright: "" }}
      />
      <Section<{ target: number; label: string }>
        title="ফান্ড লক্ষ্যমাত্রা (Goal)"
        settingKey="fund_goal"
        fields={[
          { name: "label", label: "লক্ষ্যমাত্রার নাম" },
          { name: "target", label: "লক্ষ্য পরিমাণ (৳)", type: "number" },
        ]}
        defaults={{ target: 100000, label: "ফান্ড লক্ষ্যমাত্রা" }}
      />
      <ActivistsEditor />
    </AdminPageShell>
  );
}
