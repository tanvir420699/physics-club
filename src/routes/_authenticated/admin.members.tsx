import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/members")({
  component: () => <CrudPage config={{
    table: "members",
    title: "সদস্য ব্যবস্থাপনা",
    subtitle: "নেতৃত্ব ও সাধারণ সদস্যদের সম্পূর্ণ তালিকা",
    orderBy: { col: "sort_order" },
    fields: [
      { name: "name", label: "নাম", required: true },
      { name: "roll", label: "রোল" },
      { name: "session", label: "সেশন", placeholder: "২০২৪-২৫" },
      { name: "batch", label: "ব্যাচ" },
      { name: "role", label: "পদবি", type: "select", options: ["সভাপতি","সহ-সভাপতি","সাধারণ সম্পাদক","যুগ্ম সম্পাদক","কোষাধ্যক্ষ","কার্যকরী সদস্য"] },
      { name: "status", label: "স্ট্যাটাস", type: "select", options: ["সক্রিয়","নিষ্ক্রিয়","প্রাক্তন"] },
      { name: "is_leader", label: "নেতৃত্বে?", type: "checkbox" },
      { name: "sort_order", label: "ক্রম", type: "number" },
      { name: "join_date", label: "যোগদানের তারিখ", type: "date" },
      { name: "social", label: "সোশ্যাল লিঙ্ক" },
      { name: "photo_url", label: "প্রোফাইল ছবির URL", type: "url" },
      { name: "bio", label: "সংক্ষিপ্ত বায়ো", type: "textarea" },
    ],
    defaults: { name: "", roll: "", session: "", batch: "", role: "কার্যকরী সদস্য", status: "সক্রিয়", is_leader: false, sort_order: 0, join_date: "", social: "", photo_url: "", bio: "" },
    columns: [
      { label: "নাম", render: r => (
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gold-gradient text-navy-deep font-bold flex items-center justify-center overflow-hidden">
            {r.photo_url ? <img src={r.photo_url as string} alt="" className="w-full h-full object-cover" /> : (r.name as string)?.[0]}
          </div>
          <div>
            <div className="font-medium text-navy">{r.name as string}</div>
            <div className="text-xs text-muted-foreground">{(r.role as string) ?? ""}</div>
          </div>
        </div>
      )},
      { label: "রোল / ব্যাচ", render: r => <span className="text-muted-foreground">{(r.roll as string) ?? "—"} • {(r.batch as string) ?? "—"}</span> },
      { label: "নেতৃত্ব", render: r => r.is_leader ? <span className="px-2 py-0.5 text-xs rounded-full bg-gold/30 text-maroon font-semibold">নেতা</span> : <span className="text-xs text-muted-foreground">সাধারণ</span> },
      { label: "স্ট্যাটাস", render: r => <span className="text-xs">{r.status as string}</span> },
    ],
  }} />,
});
