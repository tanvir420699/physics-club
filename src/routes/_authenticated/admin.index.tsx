import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, Trophy, Activity, Inbox, Calendar, Pin } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const [s, setS] = useState({ members: 0, ach: 0, ongoing: 0, events: 0, notices: 0, msgs: 0 });
  useEffect(() => {
    const db = supabase as unknown as { from: (t: string) => { select: (s: string, o: { count: "exact"; head: true }) => Promise<{ count: number | null }> } };
    const c = (t: string) => db.from(t).select("id", { count: "exact", head: true });
    Promise.all([c("members"), c("achievements"), c("ongoing_activities"), c("events"), c("notices"), c("contact_messages")])
      .then(([a,b,d,e,f,g]) => setS({ members:a.count??0, ach:b.count??0, ongoing:d.count??0, events:e.count??0, notices:f.count??0, msgs:g.count??0 }));
  }, []);
  const cards = [
    { label: "মোট সদস্য", val: s.members, icon: Users, color: "from-blue-500 to-indigo-600" },
    { label: "অর্জন", val: s.ach, icon: Trophy, color: "from-amber-400 to-orange-500" },
    { label: "চলমান কার্যক্রম", val: s.ongoing, icon: Activity, color: "from-emerald-500 to-teal-600" },
    { label: "ইভেন্ট", val: s.events, icon: Calendar, color: "from-rose-500 to-pink-600" },
    { label: "নোটিশ", val: s.notices, icon: Pin, color: "from-purple-500 to-fuchsia-600" },
    { label: "অপঠিত বার্তা", val: s.msgs, icon: Inbox, color: "from-slate-600 to-slate-800" },
  ];
  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-navy mb-1">স্বাগতম, অ্যাডমিন</h1>
      <p className="text-muted-foreground mb-8">এক নজরে ক্লাবের সকল ডেটা</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map(c => (
          <div key={c.label} className={`p-6 rounded-2xl text-white bg-gradient-to-br ${c.color} shadow-elegant hover:-translate-y-1 transition-transform`}>
            <c.icon className="w-7 h-7 mb-3 opacity-80" />
            <div className="text-xs uppercase tracking-wider opacity-80">{c.label}</div>
            <div className="text-4xl font-bold mt-1">{c.val.toLocaleString("bn-BD")}</div>
          </div>
        ))}
      </div>
      <div className="mt-10 p-6 rounded-2xl bg-card border border-border shadow-card">
        <h2 className="text-lg font-bold text-navy mb-2">দ্রুত নির্দেশিকা</h2>
        <ul className="text-sm text-muted-foreground space-y-2 list-disc pl-5">
          <li>বাম পাশের মেনু থেকে যেকোনো সেকশন নির্বাচন করুন</li>
          <li>প্রতিটি পেজে নতুন রেকর্ড যোগ, সম্পাদনা ও মুছে ফেলা যাবে</li>
          <li>সাইট সেটিংস থেকে হোম পেজের হিরো, যোগাযোগ ও ফুটার টেক্সট পরিবর্তন করুন</li>
          <li>ছবির জন্য সরাসরি ইমেজ URL পেস্ট করুন (যেমনঃ Imgur, Postimages থেকে)</li>
        </ul>
      </div>
    </div>
  );
}
