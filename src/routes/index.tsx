import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";

import { supabase } from "@/integrations/supabase/client";
import { tables, getSetting, toggleRsvp, toggleReaction, type HeroSettings, type ContactSettings, type ActivistSector } from "@/lib/api";
import { useIsAdmin } from "@/hooks/use-admin";
import { Calendar, MapPin, Pin, Search, Send, TrendingUp, TrendingDown, Wallet, Mail, Facebook, Clock, MapPinned, Heart, Users as UsersIcon, ImageOff } from "lucide-react";
import { toast } from "sonner";

const fade = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] as const },
};

const SectionHead = ({ icon, title, sub, light = false }: { icon: string; title: string; sub: string; light?: boolean }) => (
  <motion.div {...fade} className="text-center mb-12">
    <div className="inline-flex items-center gap-3 mb-3">
      <span className={`w-12 h-12 rounded-full ${light ? "bg-gold text-navy-deep" : "bg-navy text-gold"} flex items-center justify-center text-xl shadow-card`}>{icon}</span>
      <h2 className={`text-3xl md:text-4xl font-bold ${light ? "text-cream" : "text-navy"}`}>{title}</h2>
    </div>
    <p className={`text-sm ${light ? "text-cream/70" : "text-muted-foreground"}`}>{sub}</p>
  </motion.div>
);

/* ----------------- HERO ----------------- */
function Hero() {
  const [h, setH] = useState<HeroSettings | null>(null);
  useEffect(() => { getSetting<HeroSettings>("hero").then(setH); }, []);
  const eqs = [
    { t: "E = mc²", top: "14%", left: "6%", size: "2.1rem", r: -6 },
    { t: "F = ma", top: "70%", left: "8%", size: "1.7rem", r: 4 },
    { t: "λ = h/p", top: "22%", left: "80%", size: "1.9rem", r: 7 },
    { t: "PV = nRT", top: "78%", left: "76%", size: "1.5rem", r: -5 },
    { t: "ΔE = hf", top: "46%", left: "2%", size: "1.4rem", r: 3 },
    { t: "v = u + at", top: "10%", left: "55%", size: "1.4rem", r: -4 },
  ];
  return (
    <header id="home" className="relative min-h-screen bg-hero-gradient text-cream overflow-hidden pt-24">
      {eqs.map((e, i) => (
        <span key={i} className="absolute font-display text-cream/15 select-none pointer-events-none animate-chalk"
          style={{ top: e.top, left: e.left, fontSize: e.size, ["--r" as never]: `${e.r}deg`, animationDelay: `${i * 0.7}s` }}>
          {e.t}
        </span>
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,oklch(0.78_0.13_80/0.08),transparent_55%)]" />

      <div className="relative max-w-7xl mx-auto px-5 py-20 grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9 }}>
          <span className="inline-block text-xs uppercase tracking-[0.25em] text-gold-light/90 mb-4">{h?.eyebrow}</span>
          <h1 className="font-bold text-6xl md:text-8xl leading-[0.95] mb-2">
            <span className="text-cream">{h?.title?.split(" ")[0] ?? "ফিজিক্স"} </span>
            <em className="not-italic text-gradient-gold">{h?.title?.split(" ").slice(1).join(" ") || "ক্লাব"}</em>
          </h1>
          <div className="font-display text-2xl text-gold-light/80 tracking-[0.3em] mb-5">{h?.subtitle}</div>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/15 border border-gold/40 text-gold-light text-sm mb-6">⚛ প্রতিষ্ঠিত: {h?.founded}</span>
          <p className="text-cream/80 text-lg leading-relaxed mb-8 max-w-xl">{h?.description}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#members" className="px-6 py-3 rounded-md bg-gold-gradient text-navy-deep font-semibold shadow-gold hover:scale-105 transition-transform">সদস্য তালিকা দেখুন</a>
            <a href="#contact" className="px-6 py-3 rounded-md border-2 border-gold-light/70 text-gold-light font-semibold hover:bg-gold-light/10 transition">যোগাযোগ করুন</a>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, delay: 0.2 }}
          className="flex items-center justify-center">
          <div className="orbit-wrap animate-float">
            <div className="orbit orbit-1"><span className="electron" /></div>
            <div className="orbit orbit-2"><span className="electron" /></div>
            <div className="orbit orbit-3"><span className="electron" /></div>
            <div className="nucleus animate-glow" />
          </div>
        </motion.div>
      </div>
    </header>
  );
}

/* ----------------- ABOUT ----------------- */
function About() {
  const [cards, setCards] = useState<Array<{ id: string; icon: string; title: string; description: string }>>([]);
  useEffect(() => { tables.about().then(({ data }) => setCards((data as never) ?? [])); }, []);
  return (
    <section id="about" className="py-24 px-5">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="⚛" title="ক্লাব পরিচিতি" sub="আমাদের লক্ষ্য ও কার্যক্রমের ভিত্তি" />
        <div className="grid md:grid-cols-3 gap-6">
          {cards.map((c, i) => (
            <motion.div key={c.id} {...fade} transition={{ ...fade.transition, delay: i * 0.1 }}
              className="group p-7 rounded-2xl bg-card border border-border shadow-card hover:shadow-elegant hover:-translate-y-1 transition-all">
              <div className="text-4xl mb-3 group-hover:scale-110 inline-block transition-transform">{c.icon}</div>
              <h3 className="text-xl font-bold text-navy mb-2">{c.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------- MEMBERS ----------------- */
type Member = { id: string; name: string; roll?: string|null; session?: string|null; status?: string|null; role?: string|null; batch?: string|null; bio?: string|null; email?: string|null; social?: string|null; photo_url?: string|null; is_leader: boolean };
function Members() {
  const [list, setList] = useState<Member[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => { tables.members().then(({ data }) => setList((data as never) ?? [])); }, []);
  const leaders = list.filter(m => m.is_leader);
  const general = list.filter(m => !m.is_leader);
  const filtered = general.filter(m =>
    !q || m.name.toLowerCase().includes(q.toLowerCase()) || (m.roll ?? "").includes(q));

  return (
    <section id="members" className="py-24 px-5 bg-cream-deep">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="👥" title="ক্লাবের সদস্যবৃন্দ" sub="নেতৃত্বে যারা আছেন, এবং যারা ক্লাবের প্রাণ" />
        {leaders.length > 0 && (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mb-12">
            {leaders.map((m, i) => (
              <motion.div key={m.id} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }}
                className="text-center p-5 rounded-2xl bg-card border-2 border-gold/40 shadow-gold hover:-translate-y-1 transition">
                <div className="w-24 h-24 mx-auto mb-3 rounded-full bg-gold-gradient flex items-center justify-center text-3xl font-bold text-navy-deep overflow-hidden">
                  {m.photo_url ? <img src={m.photo_url} alt={m.name} className="w-full h-full object-cover" /> : m.name[0]}
                </div>
                <h4 className="font-bold text-navy">{m.name}</h4>
                <div className="text-xs uppercase tracking-wider text-maroon font-semibold mt-1">{m.role}</div>
                {m.batch && <div className="text-xs text-muted-foreground mt-1">ব্যাচ {m.batch}</div>}
              </motion.div>
            ))}
          </div>
        )}

        <div className="bg-card rounded-2xl shadow-card border border-border p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="font-bold text-navy text-lg">সাধারণ সদস্য তালিকা</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="নাম দিয়ে খুঁজুন..."
                className="pl-9 pr-3 py-2 rounded-md border border-input bg-background text-sm w-64 focus:ring-2 focus:ring-ring outline-none" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                <tr><th className="py-2 pr-4">রোল</th><th className="py-2 pr-4">নাম</th><th className="py-2 pr-4">সেশন</th><th className="py-2">স্ট্যাটাস</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">কোনো সদস্য পাওয়া যায়নি।</td></tr>
                ) : filtered.map(m => (
                  <tr key={m.id} className="border-b border-border/60 hover:bg-secondary/40 transition">
                    <td className="py-2.5 pr-4 font-medium text-navy">{m.roll ?? "—"}</td>
                    <td className="py-2.5 pr-4">{m.name}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{m.session ?? "—"}</td>
                    <td className="py-2.5"><span className="inline-block px-2 py-0.5 rounded-full bg-gold/20 text-maroon text-xs">{m.status ?? "সক্রিয়"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------- REGISTERED USERS (বিস্তারিত সদস্য প্রোফাইল) ----------------- */
type RegMember = { id: string; full_name: string|null; display_name: string|null; username: string|null; avatar_url: string|null; session: string|null; year: string|null; roll: string|null };
function RegisteredMembers() {
  const [list, setList] = useState<RegMember[]>([]);
  useEffect(() => {
    (supabase as unknown as { from: (t: string) => { select: (q: string) => { order: (c: string, o: { ascending: boolean }) => Promise<{ data: RegMember[] | null }> } } })
      .from("member_profiles")
      .select("id, full_name, display_name, username, avatar_url, session, year, roll")
      .order("created_at", { ascending: false })
      .then(({ data }) => setList(data ?? []));
  }, []);
  return (
    <section id="registered" className="py-24 px-5 bg-cream-deep">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="🪪" title="বিস্তারিত সদস্য প্রোফাইল" sub="নিবন্ধিত সদস্যদের তালিকা" />
        {list.length === 0 ? (
          <p className="text-center text-muted-foreground">এখনো কোনো নিবন্ধিত সদস্য নেই।</p>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {list.map((m, i) => {
              const name = m.full_name || m.display_name || m.username || "সদস্য";
              return (
                <motion.div key={m.id} {...fade} transition={{ ...fade.transition, delay: (i % 8) * 0.05 }}
                  className="group p-5 rounded-2xl bg-card border border-border shadow-card hover:shadow-elegant hover:-translate-y-1 transition text-center">
                  <div className="w-24 h-24 mx-auto mb-3 rounded-full bg-gold-gradient flex items-center justify-center text-3xl font-bold text-navy-deep overflow-hidden ring-4 ring-gold/20 group-hover:ring-gold/50 transition">
                    {m.avatar_url ? <img src={m.avatar_url} alt={name} className="w-full h-full object-cover" /> : name[0]}
                  </div>
                  <h4 className="font-bold text-navy leading-tight">{name}</h4>
                  {m.username && <div className="text-xs text-muted-foreground">@{m.username}</div>}
                  <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[11px]">
                    {m.roll && <span className="px-2 py-0.5 rounded-full bg-navy/10 text-navy font-medium">রোল {m.roll}</span>}
                    {m.session && <span className="px-2 py-0.5 rounded-full bg-gold/20 text-maroon font-medium">{m.session}</span>}
                    {m.year && <span className="px-2 py-0.5 rounded-full bg-secondary text-navy font-medium">{m.year}</span>}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/* ----------------- ACHIEVEMENTS (timeline) ----------------- */
function Achievements() {
  const [list, setList] = useState<Array<{ id: string; date: string; title: string; description: string|null }>>([]);
  useEffect(() => { tables.achievements().then(({ data }) => setList((data as never) ?? [])); }, []);
  return (
    <section id="achievements" className="py-24 px-5 bg-navy-deep text-cream">
      <div className="max-w-4xl mx-auto">
        <SectionHead icon="🏆" title="সম্পন্ন কার্যক্রম ও অর্জন" sub="এ পর্যন্ত ক্লাবের উল্লেখযোগ্য কাজ" light />
        <div className="relative pl-8 border-l-2 border-gold/40 space-y-8">
          {list.length === 0 && <p className="text-cream/60 text-center">এখনো কোনো অর্জন যোগ করা হয়নি।</p>}
          {list.map((a, i) => (
            <motion.div key={a.id} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }} className="relative">
              <div className="absolute -left-[37px] top-2 w-4 h-4 rounded-full bg-gold-gradient shadow-gold" />
              <div className="text-xs text-gold-light/80 mb-1">{new Date(a.date).toLocaleDateString("bn-BD")}</div>
              <h4 className="text-lg font-bold text-cream mb-1">{a.title}</h4>
              {a.description && <p className="text-cream/75 text-sm">{a.description}</p>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------- ONGOING ----------------- */
function Ongoing() {
  const [list, setList] = useState<Array<{ id: string; title: string; description: string|null; progress: number }>>([]);
  useEffect(() => { tables.ongoing().then(({ data }) => setList((data as never) ?? [])); }, []);
  return (
    <section id="ongoing" className="py-24 px-5">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="⚙" title="চলমান কার্যক্রম" sub="বর্তমানে ক্লাবে যা চলছে" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((o, i) => (
            <motion.div key={o.id} {...fade} transition={{ ...fade.transition, delay: i * 0.05 }}
              className="p-6 rounded-2xl bg-card border border-border shadow-card">
              <h4 className="font-bold text-navy mb-1">{o.title}</h4>
              <p className="text-sm text-muted-foreground mb-4">{o.description}</p>
              <div className="flex items-center justify-between text-xs mb-1.5"><span className="text-muted-foreground">অগ্রগতি</span><span className="font-semibold text-navy">{o.progress}%</span></div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${o.progress}%` }} viewport={{ once: true }} transition={{ duration: 1.1, ease: "easeOut" }}
                  className="h-full bg-gold-gradient" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------- FUTURE ----------------- */
function Future() {
  const [list, setList] = useState<Array<{ id: string; title: string; description: string|null }>>([]);
  useEffect(() => { tables.future().then(({ data }) => setList((data as never) ?? [])); }, []);
  return (
    <section id="future" className="py-24 px-5 bg-cream-deep">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="🚀" title="ভবিষ্যৎ পরিকল্পনা" sub="ক্লাবের সামনের দিনের লক্ষ্য ও স্বপ্ন" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((f, i) => (
            <motion.div key={f.id} {...fade} transition={{ ...fade.transition, delay: i * 0.05 }}
              className="p-6 rounded-2xl bg-card border-l-4 border-l-gold border-y border-r border-border shadow-card">
              <h4 className="font-bold text-navy mb-2">{f.title}</h4>
              <p className="text-sm text-muted-foreground">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------- FUND ----------------- */
type FundGoal = { target: number; label: string };
function Fund() {
  const [list, setList] = useState<Array<{ id: string; entry_date: string; description: string; entry_type: string; amount: number }>>([]);
  const [goal, setGoal] = useState<FundGoal | null>(null);
  useEffect(() => {
    tables.fund().then(({ data }) => setList((data as never) ?? []));
    getSetting<FundGoal>("fund_goal").then(setGoal);
  }, []);
  const income = list.filter(e => e.entry_type === "income").reduce((s, e) => s + Number(e.amount), 0);
  const expense = list.filter(e => e.entry_type === "expense").reduce((s, e) => s + Number(e.amount), 0);
  const balance = income - expense;
  const target = goal?.target ?? 0;
  const pct = target > 0 ? Math.min(100, Math.max(0, (balance / target) * 100)) : 0;
  return (
    <section id="fund" className="py-24 px-5">
      <div className="max-w-5xl mx-auto">
        <SectionHead icon="💰" title="ফান্ড ও হিসাব" sub="স্বচ্ছতার জন্য ক্লাবের আয়-ব্যয়ের বিবরণ" />
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {[
            { label: "মোট আয়", val: income, icon: TrendingUp, cls: "text-emerald-700 bg-emerald-50" },
            { label: "মোট ব্যয়", val: expense, icon: TrendingDown, cls: "text-destructive bg-red-50" },
            { label: "বর্তমান স্থিতি", val: balance, icon: Wallet, cls: "text-navy bg-cream-deep" },
          ].map(c => (
            <motion.div key={c.label} {...fade} className={`p-6 rounded-2xl shadow-card border border-border ${c.cls}`}>
              <c.icon className="w-6 h-6 mb-2 opacity-80" />
              <div className="text-xs uppercase tracking-wider opacity-75 mb-1">{c.label}</div>
              <div className="text-2xl font-bold">৳ {c.val.toLocaleString("bn-BD")}</div>
            </motion.div>
          ))}
        </div>
        {target > 0 && (
          <motion.div {...fade} className="mb-8 p-5 rounded-2xl bg-card border border-border shadow-card">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="font-semibold text-navy">{goal?.label ?? "ফান্ড লক্ষ্যমাত্রা"}</span>
              <span className="text-muted-foreground">৳ {balance.toLocaleString("bn-BD")} / ৳ {target.toLocaleString("bn-BD")}</span>
            </div>
            <div className="relative h-4 rounded-full bg-secondary overflow-hidden">
              <motion.div initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeOut" }}
                className="h-full bg-gold-gradient" />
            </div>
            <div className="mt-2 text-right text-xs font-bold text-maroon">{pct.toFixed(1).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d])}% সম্পন্ন</div>
          </motion.div>
        )}
        <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="px-4 py-3">তারিখ</th><th className="px-4 py-3">বিবরণ</th><th className="px-4 py-3">ধরন</th><th className="px-4 py-3 text-right">পরিমাণ</th></tr>
            </thead>
            <tbody>
              {list.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">কোনো এন্ট্রি নেই।</td></tr>}
              {list.map(e => (
                <tr key={e.id} className="border-t border-border/60">
                  <td className="px-4 py-2.5 text-muted-foreground">{new Date(e.entry_date).toLocaleDateString("bn-BD")}</td>
                  <td className="px-4 py-2.5">{e.description}</td>
                  <td className="px-4 py-2.5"><span className={`px-2 py-0.5 rounded-full text-xs ${e.entry_type === "income" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-destructive"}`}>{e.entry_type === "income" ? "আয়" : "ব্যয়"}</span></td>
                  <td className="px-4 py-2.5 text-right font-semibold">৳ {Number(e.amount).toLocaleString("bn-BD")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ----------------- STATS ----------------- */
function Stats() {
  const [c, setC] = useState({ members: 0, ach: 0, ongoing: 0, founded: "২০২৬" });
  useEffect(() => {
    Promise.all([
      supabase.from("members").select("id", { count: "exact", head: true }),
      supabase.from("achievements").select("id", { count: "exact", head: true }),
      supabase.from("ongoing_activities").select("id", { count: "exact", head: true }),
      getSetting<HeroSettings>("hero"),
    ]).then(([m, a, o, h]) => setC({ members: m.count ?? 0, ach: a.count ?? 0, ongoing: o.count ?? 0, founded: h?.founded ?? "২০২৬" }));
  }, []);
  const items = [
    { num: c.members, label: "সক্রিয় সদস্য" },
    { num: c.ach, label: "সম্পন্ন কার্যক্রম" },
    { num: c.ongoing, label: "চলমান প্রজেক্ট" },
    { num: c.founded, label: "প্রতিষ্ঠার সাল" },
  ];
  return (
    <section className="py-20 px-5 bg-hero-gradient text-cream">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-5">
        {items.map((s, i) => (
          <motion.div key={i} {...fade} transition={{ ...fade.transition, delay: i * 0.08 }}
            className="text-center p-6 rounded-2xl bg-cream/5 border border-gold/20 backdrop-blur">
            <div className="text-4xl md:text-5xl font-bold text-gradient-gold mb-1">{typeof s.num === "number" ? s.num.toLocaleString("bn-BD") : s.num}</div>
            <div className="text-xs uppercase tracking-wider text-cream/70">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ----------------- NOTICES ----------------- */
function Notices() {
  const { session } = useIsAdmin();
  const [list, setList] = useState<Array<{ id: string; title: string; description: string|null; notice_date: string; pinned: boolean }>>([]);
  const [reactions, setReactions] = useState<Array<{ notice_id: string; user_id: string }>>([]);

  const loadReactions = () => tables.reactions().then(({ data }) => setReactions((data as Array<{notice_id:string;user_id:string}>) ?? []));
  useEffect(() => { tables.notices().then(({ data }) => setList((data as never) ?? [])); loadReactions(); }, []);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    reactions.forEach(r => map.set(r.notice_id, (map.get(r.notice_id) ?? 0) + 1));
    return map;
  }, [reactions]);
  const myReactions = useMemo(() => new Set(reactions.filter(r => r.user_id === session?.user.id).map(r => r.notice_id)), [reactions, session]);

  const onReact = async (noticeId: string) => {
    if (!session) { toast.info("রিঅ্যাক্ট করতে লগইন করুন"); return; }
    const reacted = myReactions.has(noticeId);
    // optimistic
    setReactions(prev => reacted
      ? prev.filter(r => !(r.notice_id === noticeId && r.user_id === session.user.id))
      : [...prev, { notice_id: noticeId, user_id: session.user.id }]);
    const { error } = await toggleReaction(noticeId, session.user.id, reacted);
    if (error) { toast.error("সমস্যা হয়েছে"); loadReactions(); }
  };

  return (
    <section id="notice" className="py-24 px-5">
      <div className="max-w-4xl mx-auto">
        <SectionHead icon="📌" title="নোটিশ বোর্ড" sub="ক্লাবের সর্বশেষ ঘোষণা ও নির্দেশনা" />
        <div className="space-y-3">
          {list.length === 0 && <p className="text-center text-muted-foreground">এখনো কোনো নোটিশ নেই।</p>}
          {list.map((n, i) => {
            const count = counts.get(n.id) ?? 0;
            const mine = myReactions.has(n.id);
            return (
              <motion.article key={n.id} {...fade} transition={{ ...fade.transition, delay: i * 0.05 }}
                className={`p-5 rounded-xl border shadow-card ${n.pinned ? "bg-gold/10 border-gold/40" : "bg-card border-border"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {n.pinned && <Pin className="w-4 h-4 text-gold fill-gold" />}
                      <h4 className="font-bold text-navy">{n.title}</h4>
                    </div>
                    {n.description && <p className="text-sm text-muted-foreground">{n.description}</p>}
                    <button onClick={() => onReact(n.id)}
                      className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition ${mine ? "bg-maroon/10 border-maroon/40 text-maroon" : "bg-secondary border-border text-muted-foreground hover:text-navy"}`}>
                      <Heart className={`w-3.5 h-3.5 ${mine ? "fill-maroon" : ""}`} /> {count > 0 ? count.toLocaleString("bn-BD") : "প্রতিক্রিয়া"}
                    </button>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{new Date(n.notice_date).toLocaleDateString("bn-BD")}</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ----------------- EVENTS ----------------- */
function Events() {
  const { session } = useIsAdmin();
  const [list, setList] = useState<Array<{ id: string; title: string; description: string|null; event_date: string; location: string|null }>>([]);
  const [rsvps, setRsvps] = useState<Array<{ event_id: string; user_id: string }>>([]);

  const loadRsvps = () => tables.rsvps().then(({ data }) => setRsvps((data as Array<{event_id:string;user_id:string}>) ?? []));
  useEffect(() => { tables.events().then(({ data }) => setList((data as never) ?? [])); loadRsvps(); }, []);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    rsvps.forEach(r => m.set(r.event_id, (m.get(r.event_id) ?? 0) + 1));
    return m;
  }, [rsvps]);
  const mine = useMemo(() => new Set(rsvps.filter(r => r.user_id === session?.user.id).map(r => r.event_id)), [rsvps, session]);

  const onRsvp = async (eventId: string) => {
    if (!session) { toast.info("যোগ দিতে লগইন করুন"); return; }
    const going = mine.has(eventId);
    setRsvps(prev => going
      ? prev.filter(r => !(r.event_id === eventId && r.user_id === session.user.id))
      : [...prev, { event_id: eventId, user_id: session.user.id }]);
    const { error } = await toggleRsvp(eventId, session.user.id, going);
    if (error) { toast.error("সমস্যা হয়েছে"); loadRsvps(); }
  };

  return (
    <section id="events" className="py-24 px-5 bg-cream-deep">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="📅" title="আসন্ন ইভেন্ট" sub="ক্লাবের ইভেন্ট ক্যালেন্ডার" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.length === 0 && <p className="text-center text-muted-foreground col-span-full">এখনো কোনো ইভেন্ট নেই।</p>}
          {list.map((e, i) => {
            const d = new Date(e.event_date);
            const count = counts.get(e.id) ?? 0;
            const going = mine.has(e.id);
            return (
              <motion.div key={e.id} {...fade} transition={{ ...fade.transition, delay: i * 0.05 }}
                className="group bg-card rounded-2xl shadow-card border border-border overflow-hidden hover:-translate-y-1 hover:shadow-elegant transition flex flex-col">
                <div className="bg-gold-gradient text-navy-deep px-5 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-3xl font-bold leading-none">{d.toLocaleDateString("bn-BD", { day: "2-digit" })}</div>
                    <div className="text-xs uppercase font-semibold tracking-wider">{d.toLocaleDateString("bn-BD", { month: "short" })}</div>
                  </div>
                  <Calendar className="w-7 h-7 opacity-60" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h4 className="font-bold text-navy mb-1">{e.title}</h4>
                  {e.location && <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2"><MapPin className="w-3.5 h-3.5" />{e.location}</div>}
                  {e.description && <p className="text-sm text-muted-foreground flex-1">{e.description}</p>}
                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-border">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><UsersIcon className="w-3.5 h-3.5" /> {count.toLocaleString("bn-BD")} জন যাচ্ছেন</span>
                    <button onClick={() => onRsvp(e.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition ${going ? "bg-navy text-cream border-navy" : "bg-gold-gradient text-navy-deep border-transparent hover:scale-105"}`}>
                      {going ? "✓ যাচ্ছি" : "যোগ দেবো"}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ----------------- GALLERY ----------------- */
function Gallery() {
  const [list, setList] = useState<Array<{ id: string; caption: string|null; photo_url: string; album: string }>>([]);
  const [album, setAlbum] = useState<string>("সব");
  useEffect(() => { tables.gallery().then(({ data }) => setList((data as never) ?? [])); }, []);
  const albums = ["সব", ...Array.from(new Set(list.map(g => g.album)))];
  const filtered = album === "সব" ? list : list.filter(g => g.album === album);
  return (
    <section id="gallery" className="py-24 px-5">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="📷" title="গ্যালারি" sub="ক্লাবের অনুষ্ঠান ও কার্যক্রমের ছবি" />
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {albums.map(a => (
            <button key={a} onClick={() => setAlbum(a)}
              className={`px-4 py-1.5 rounded-full text-sm border transition ${album === a ? "bg-navy text-cream border-navy" : "bg-card text-navy border-border hover:bg-secondary"}`}>
              {a}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.length === 0 && <p className="col-span-full text-center text-muted-foreground py-8">এখনো ছবি নেই।</p>}
          {filtered.map((g, i) => (
            <motion.a key={g.id} href={g.photo_url} target="_blank" rel="noreferrer" {...fade} transition={{ ...fade.transition, delay: (i % 8) * 0.04 }}
              className="group relative aspect-square rounded-xl overflow-hidden shadow-card bg-secondary">
              <img src={g.photo_url} alt={g.caption ?? "gallery"} loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                onError={(ev) => {
                  const img = ev.currentTarget;
                  img.style.display = "none";
                  const fb = img.nextElementSibling as HTMLElement | null;
                  if (fb) fb.style.display = "flex";
                }} />
              <div style={{ display: "none" }} className="absolute inset-0 items-center justify-center text-muted-foreground bg-secondary">
                <ImageOff className="w-8 h-8" />
              </div>
              {g.caption && <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-navy-deep/90 to-transparent text-cream text-xs font-medium">{g.caption}</div>}
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------- ACTIVISTS ----------------- */
function Activists() {
  const [sectors, setSectors] = useState<ActivistSector[]>([]);
  useEffect(() => { getSetting<ActivistSector[]>("activists").then(s => setSectors(s ?? [])); }, []);
  return (
    <section id="activists" className="py-24 px-5 bg-[oklch(0.20_0.07_25)] text-cream">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="⚡" title="ক্লাব অ্যাক্টিভিস্ট" sub="বিতর্ক, খেলাধুলা ও গেমিং — ক্লাবের সকল সক্রিয় শাখা" light />
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {sectors.map((s, i) => (
            <motion.div key={s.key} {...fade} transition={{ ...fade.transition, delay: i * 0.08 }}
              className="p-6 rounded-2xl bg-cream/5 border border-gold/30 backdrop-blur hover:bg-cream/10 hover:-translate-y-1 transition cursor-pointer">
              <div className="text-4xl mb-3">{s.icon}</div>
              <h4 className="text-lg font-bold mb-1">{s.title}</h4>
              <p className="text-sm text-cream/70 mb-3">{s.tagline}</p>
              <span className="inline-block text-xs px-2 py-1 rounded-full bg-gold/20 text-gold-light">{s.subtitle}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------- CONTACT ----------------- */
function Contact() {
  const [c, setC] = useState<ContactSettings | null>(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { getSetting<ContactSettings>("contact").then(setC); }, []);

  const submit = async () => {
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name || !email || !message) { toast.error("সব ঘর পূরণ করুন।"); return; }
    if (name.length > 100) { toast.error("নাম খুব বড়।"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) { toast.error("সঠিক ইমেইল দিন।"); return; }
    if (message.length > 2000) { toast.error("বার্তা 2000 অক্ষরের কম রাখুন।"); return; }
    setSubmitting(true);
    const { error } = await supabase.from("contact_messages").insert({ name, email, message });
    setSubmitting(false);
    if (error) { toast.error("পাঠাতে সমস্যা হয়েছে।"); return; }
    toast.success("মেসেজ পাঠানো হয়েছে। ধন্যবাদ!");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <section id="contact" className="py-24 px-5 bg-cream-deep">
      <div className="max-w-6xl mx-auto">
        <SectionHead icon="✉" title="যোগাযোগ" sub="আমাদের সাথে যুক্ত হোন বা কোনো জিজ্ঞাসা থাকলে জানান" />
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div {...fade} className="p-7 rounded-2xl bg-card shadow-card border border-border">
            <h3 className="font-bold text-navy text-lg mb-4">যোগাযোগের তথ্য</h3>
            <div className="space-y-4 text-sm">
              <div className="flex gap-3"><MapPinned className="w-5 h-5 text-gold shrink-0 mt-0.5" /><span className="whitespace-pre-line text-muted-foreground">{c?.address}</span></div>
              <div className="flex gap-3"><Mail className="w-5 h-5 text-gold shrink-0 mt-0.5" /><a href={`mailto:${c?.email}`} className="text-navy hover:underline">{c?.email}</a></div>
              <div className="flex gap-3"><Facebook className="w-5 h-5 text-gold shrink-0 mt-0.5" /><a href={c?.facebook} target="_blank" rel="noreferrer" className="text-navy hover:underline">ফেসবুক গ্রুপে যোগ দিন</a></div>
              <div className="flex gap-3"><Clock className="w-5 h-5 text-gold shrink-0 mt-0.5" /><span className="text-muted-foreground">{c?.meeting}</span></div>
            </div>
            {c?.map_query && (
              <div className="mt-5 rounded-xl overflow-hidden border border-border h-56">
                <iframe src={`https://www.google.com/maps?q=${encodeURIComponent(c.map_query)}&output=embed`} className="w-full h-full" loading="lazy" title="map" />
              </div>
            )}
          </motion.div>
          <motion.div {...fade} className="p-7 rounded-2xl bg-card shadow-card border border-border">
            <h3 className="font-bold text-navy text-lg mb-4">মেসেজ পাঠান</h3>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} maxLength={100} placeholder="আপনার নাম" className="w-full px-3 py-2.5 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring" />
              <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} type="email" maxLength={255} placeholder="ইমেইল" className="w-full px-3 py-2.5 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring" />
              <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} rows={5} maxLength={2000} placeholder="আপনার বার্তা..." className="w-full px-3 py-2.5 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring resize-none" />
              <button onClick={submit} disabled={submitting} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-navy text-cream font-medium hover:bg-navy-deep disabled:opacity-60 shadow-card">
                <Send className="w-4 h-4" /> {submitting ? "পাঠানো হচ্ছে..." : "পাঠান"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ----------------- PAGE ----------------- */
import { createFileRoute } from "@tanstack/react-router";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ফিজিক্স ক্লাব | সরকারি দেবেন্দ্র কলেজ, মানিকগঞ্জ" },
      { name: "description", content: "সরকারি দেবেন্দ্র কলেজের পদার্থবিদ্যা বিভাগের ফিজিক্স ক্লাব — সদস্য, ইভেন্ট, গ্যালারি ও সকল কার্যক্রম।" },
      { property: "og:title", content: "ফিজিক্স ক্লাব | সরকারি দেবেন্দ্র কলেজ" },
      { property: "og:description", content: "জিজ্ঞাসা থেকে আবিষ্কার — পদার্থবিজ্ঞানকে এগিয়ে নেওয়ার পথে।" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div lang="bn" className="overflow-x-hidden">
      <SiteNav />
      <Hero />
      <About />
      <Members />
      <RegisteredMembers />
      <Achievements />
      <Ongoing />
      <Future />
      <Fund />
      <Stats />
      <Notices />
      <Events />
      <Gallery />
      <Activists />
      <Contact />
      <SiteFooter />
    </div>
  );
}
