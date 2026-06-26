import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-admin";
import { Atom, LogIn, ArrowLeft, UserPlus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "লগইন | ফিজিক্স ক্লাব" }] }),
  component: AuthPage,
});

type Mode = "login" | "signup";
type Step = "form" | "otp";

const toBn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const SESSIONS: string[] = (() => {
  const out: string[] = [];
  for (let y = 2010; y <= 2026; y++) out.push(`${toBn(y)}-${toBn(y + 1)}`);
  return out.reverse();
})();
const YEARS = ["১ম বর্ষ", "২য় বর্ষ", "৩য় বর্ষ", "৪র্থ বর্ষ", "মাস্টার্স"];
const ROLES = ["সাধারণ সদস্য", "সহযোগী সদস্য", "স্বেচ্ছাসেবক", "শিক্ষার্থী"];

function AuthPage() {
  const navigate = useNavigate();
  const { session, loading } = useSession();
  const [adminExists, setAdminExists] = useState<boolean | null>(null);
  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState<Step>("form");
  const [busy, setBusy] = useState(false);
  const [otp, setOtp] = useState("");

  const [f, setF] = useState({
    full_name: "", username: "", email: "", member_role: "সাধারণ সদস্য",
    phone: "", password: "", confirm: "", session: "", year: "", roll: "", reason: "",
  });
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    (supabase.rpc as unknown as (n: string) => Promise<{ data: boolean | null }>)("admin_exists")
      .then(({ data }) => {
        const exists = !!data;
        setAdminExists(exists);
        if (!exists) setMode("signup");
      });
  }, []);

  useEffect(() => {
    if (!loading && session && step === "form") {
      supabase.from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin").maybeSingle()
        .then(({ data }) => navigate({ to: data ? "/admin" : "/" }));
    }
  }, [session, loading, navigate, step]);

  const validate = () => {
    if (!f.full_name.trim()) return "পূর্ণ নাম দিন";
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(f.username)) return "ইউজারনেম: ৩-২৪ অক্ষর, শুধু a-z, 0-9, _";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return "সঠিক ইমেইল দিন";
    if (!/^[\d+\-\s]{7,20}$/.test(f.phone)) return "সঠিক ফোন নাম্বার দিন";
    if (f.password.length < 6) return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষর";
    if (f.password !== f.confirm) return "পাসওয়ার্ড মিলছে না";
    if (!f.session) return "সেশন নির্বাচন করুন";
    if (!f.year) return "বর্ষ নির্বাচন করুন";
    if (!f.roll.trim()) return "রোল দিন";
    if (!f.reason.trim() || f.reason.length < 10) return "অন্তত ১০ অক্ষরের সংক্ষিপ্ত বর্ণনা দিন";
    return null;
  };

  const submitSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const err = validate();
    if (err) { toast.error(err); return; }
    setBusy(true);
    try {
      // Pre-check username/roll
      const rpc = supabase.rpc as unknown as (n: string, p?: Record<string, unknown>) => Promise<{ data: { username_taken: boolean; roll_taken: boolean } | null }>;
      const { data: chk } = await rpc("check_registration_available", { _username: f.username, _roll: f.roll });
      if (chk?.username_taken) { toast.error("এই ইউজারনেম ইতিমধ্যে নেওয়া হয়েছে"); return; }
      if (chk?.roll_taken) { toast.error("এই রোল ইতিমধ্যে নিবন্ধিত"); return; }

      const { error } = await supabase.auth.signUp({
        email: f.email.trim(),
        password: f.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            display_name: f.full_name.trim(),
            full_name: f.full_name.trim(),
            username: f.username.trim(),
            phone: f.phone.trim(),
            member_role: f.member_role,
            session: f.session,
            year: f.year,
            roll: f.roll.trim(),
            reason: f.reason.trim(),
          },
        },
      });
      if (error) { toast.error(error.message); return; }

      // First admin? After verify, claim. For now show OTP screen.
      toast.success("ইমেইলে OTP পাঠানো হয়েছে");
      setStep("otp");
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!/^\d{6}$/.test(otp)) { toast.error("৬ সংখ্যার OTP দিন"); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.verifyOtp({ email: f.email.trim(), token: otp, type: "signup" });
      if (error) { toast.error(error.message); return; }
      // First admin?
      if (adminExists === false) {
        const rpc = supabase.rpc as unknown as (n: string) => Promise<{ data: boolean | null }>;
        const { data: claimed } = await rpc("claim_first_admin");
        if (claimed) { toast.success("অ্যাডমিন অ্যাকাউন্ট তৈরি হয়েছে"); navigate({ to: "/admin" }); return; }
      }
      toast.success("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে");
      navigate({ to: "/" });
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (busy) return;
    setBusy(true);
    const { error } = await supabase.auth.resend({ type: "signup", email: f.email.trim() });
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("OTP আবার পাঠানো হয়েছে");
  };

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.password });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("লগইন সফল");
  };

  const forceSignup = adminExists === false;
  const showMode: Mode = forceSignup ? "signup" : mode;

  return (
    <div className="min-h-screen bg-hero-gradient text-cream flex items-center justify-center px-5 py-12">
      <Link to="/" className="absolute top-6 left-6 inline-flex items-center gap-2 text-cream/80 hover:text-cream text-sm"><ArrowLeft className="w-4 h-4" /> হোমে ফিরুন</Link>
      <div className="w-full max-w-xl bg-cream/5 backdrop-blur-xl border border-gold/30 rounded-2xl p-7 md:p-8 shadow-elegant">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-gold-gradient flex items-center justify-center text-navy-deep shadow-gold animate-glow"><Atom className="w-6 h-6" /></div>
          <div>
            <h1 className="text-2xl font-bold text-cream">
              {step === "otp" ? "ইমেইল যাচাই করুন" : forceSignup ? "প্রথম অ্যাডমিন তৈরি করুন" : showMode === "signup" ? "নতুন সদস্য নিবন্ধন" : "লগইন"}
            </h1>
            <p className="text-xs text-cream/60">ফিজিক্স ক্লাব · দেবেন্দ্র কলেজ</p>
          </div>
        </div>

        {step === "form" && !forceSignup && (
          <div className="flex gap-1 p-1 bg-cream/5 rounded-lg mb-5 border border-cream/10">
            {(["login", "signup"] as Mode[]).map(m => (
              <button key={m} type="button" onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition ${showMode === m ? "bg-gold-gradient text-navy-deep shadow-gold" : "text-cream/70 hover:text-cream"}`}>
                {m === "login" ? "লগইন" : "নতুন অ্যাকাউন্ট"}
              </button>
            ))}
          </div>
        )}

        {step === "otp" ? (
          <form onSubmit={verifyOtp} className="space-y-4">
            <div className="p-3 rounded-md bg-gold/15 border border-gold/30 text-xs text-gold-light flex gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span><b>{f.email}</b> ঠিকানায় ৬ সংখ্যার একটি OTP পাঠানো হয়েছে। ইমেইলটি না পেলে স্প্যাম ফোল্ডার দেখুন। ইমেইলে দেওয়া লিঙ্কে ক্লিক করলেও কাজ করবে।</span>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-gold-light mb-1.5">OTP কোড</label>
              <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric" autoComplete="one-time-code" placeholder="৬ সংখ্যার কোড"
                className="w-full px-3.5 py-3 rounded-md bg-cream/10 border border-cream/20 text-cream tracking-[0.5em] text-center text-lg outline-none focus:ring-2 focus:ring-gold" />
            </div>
            <button disabled={busy} type="submit" className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-md bg-gold-gradient text-navy-deep font-bold shadow-gold disabled:opacity-60 hover:scale-[1.01] transition">
              <ShieldCheck className="w-4 h-4" /> {busy ? "যাচাই করা হচ্ছে..." : "যাচাই করুন"}
            </button>
            <div className="flex justify-between text-xs">
              <button type="button" onClick={() => setStep("form")} className="text-cream/70 hover:text-cream">← ফিরে যান</button>
              <button type="button" onClick={resend} disabled={busy} className="text-gold-light hover:underline">OTP আবার পাঠান</button>
            </div>
          </form>
        ) : showMode === "signup" ? (
          <form onSubmit={submitSignup} className="space-y-3.5">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <Inp label="পূর্ণ নাম" value={f.full_name} onChange={v => set("full_name", v)} max={60} required />
              <Inp label="ইউজারনেম" value={f.username} onChange={v => set("username", v.toLowerCase())} max={24} required placeholder="username" />
              <Inp label="ইমেইল (বাধ্যতামূলক)" type="email" value={f.email} onChange={v => set("email", v)} max={120} required />
              <Inp label="ফোন নাম্বার (বাধ্যতামূলক)" value={f.phone} onChange={v => set("phone", v)} max={20} required />
              <Sel label="আপনার রোল" value={f.member_role} onChange={v => set("member_role", v)} options={ROLES} />
              <Inp label="রোল নাম্বার" value={f.roll} onChange={v => set("roll", v)} max={30} required />
              <Inp label="পাসওয়ার্ড" type="password" value={f.password} onChange={v => set("password", v)} max={72} required />
              <Inp label="পাসওয়ার্ড নিশ্চিত করুন" type="password" value={f.confirm} onChange={v => set("confirm", v)} max={72} required />
              <Sel label="আপনার সেশন নির্বাচন করুন" value={f.session} onChange={v => set("session", v)} options={SESSIONS} placeholder="সেশন বাছুন" />
              <Sel label="আপনার বর্ষ নির্বাচন করুন" value={f.year} onChange={v => set("year", v)} options={YEARS} placeholder="বর্ষ বাছুন" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-gold-light mb-1.5">আপনি কেন এই ক্লাবে জয়েন হতে চান?</label>
              <textarea value={f.reason} onChange={e => set("reason", e.target.value)} maxLength={600} rows={3} required
                placeholder="সংক্ষিপ্ত বর্ণনা দিন..."
                className="w-full px-3.5 py-2.5 rounded-md bg-cream/10 border border-cream/20 text-cream placeholder:text-cream/40 outline-none focus:ring-2 focus:ring-gold resize-none" />
            </div>
            <button disabled={busy || adminExists === null} type="submit" className="w-full mt-1 inline-flex items-center justify-center gap-2 py-3 rounded-md bg-gold-gradient text-navy-deep font-bold shadow-gold disabled:opacity-60 hover:scale-[1.01] transition">
              <UserPlus className="w-4 h-4" /> {busy ? "প্রক্রিয়াধীন..." : forceSignup ? "অ্যাডমিন তৈরি করুন" : "নিবন্ধন করুন"}
            </button>
            <p className="text-[11px] text-cream/60 text-center">নিবন্ধন করলে আপনার ইমেইলে একটি ৬ সংখ্যার OTP যাবে।</p>
          </form>
        ) : (
          <form onSubmit={submitLogin} className="space-y-4">
            <Inp label="ইমেইল" type="email" value={f.email} onChange={v => set("email", v)} max={120} required />
            <Inp label="পাসওয়ার্ড" type="password" value={f.password} onChange={v => set("password", v)} max={72} required />
            <button disabled={busy} type="submit" className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-md bg-gold-gradient text-navy-deep font-bold shadow-gold disabled:opacity-60 hover:scale-[1.01] transition">
              <LogIn className="w-4 h-4" /> {busy ? "প্রক্রিয়াধীন..." : "লগইন করুন"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Inp({ label, value, onChange, type = "text", max, required, placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; max?: number; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wider text-gold-light mb-1.5">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} type={type} maxLength={max} required={required} placeholder={placeholder}
        className="w-full px-3.5 py-2.5 rounded-md bg-cream/10 border border-cream/20 text-cream placeholder:text-cream/40 outline-none focus:ring-2 focus:ring-gold" />
    </div>
  );
}
function Sel({ label, value, onChange, options, placeholder }: { label: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wider text-gold-light mb-1.5">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} required
        className="w-full px-3.5 py-2.5 rounded-md bg-cream/10 border border-cream/20 text-cream outline-none focus:ring-2 focus:ring-gold">
        <option value="" className="bg-navy-deep">{placeholder ?? "বাছাই করুন"}</option>
        {options.map(o => <option key={o} value={o} className="bg-navy-deep">{o}</option>)}
      </select>
    </div>
  );
}
