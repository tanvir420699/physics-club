import { createFileRoute, Outlet, useNavigate, Link, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { useIsAdmin } from "@/hooks/use-admin";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, Settings, Info, Users, UserCheck, Trophy, Activity, Rocket, Wallet, Pin, Calendar, Image, Flame, Inbox, LogOut, Home } from "lucide-react";
import { toast } from "sonner";
import clubLogo from "@/assets/club-logo.jpg.asset.json";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "অ্যাডমিন প্যানেল | ফিজিক্স ক্লাব" }] }),
  component: AdminLayout,
});

const nav: Array<{ to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }> = [
  { to: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
  { to: "/admin/settings", label: "সাইট সেটিংস", icon: Settings },
  { to: "/admin/about", label: "পরিচিতি কার্ড", icon: Info },
  { to: "/admin/members", label: "সদস্য", icon: Users },
  { to: "/admin/users", label: "নিবন্ধিত ইউজার", icon: UserCheck },
  { to: "/admin/achievements", label: "অর্জন", icon: Trophy },
  { to: "/admin/ongoing", label: "চলমান কার্যক্রম", icon: Activity },
  { to: "/admin/future", label: "ভবিষ্যৎ পরিকল্পনা", icon: Rocket },
  { to: "/admin/fund", label: "ফান্ড", icon: Wallet },
  { to: "/admin/notices", label: "নোটিশ", icon: Pin },
  { to: "/admin/events", label: "ইভেন্ট", icon: Calendar },
  { to: "/admin/gallery", label: "গ্যালারি", icon: Image },
  { to: "/admin/activists", label: "অ্যাক্টিভিস্ট", icon: Flame },
  { to: "/admin/messages", label: "বার্তা", icon: Inbox },
];

function AdminLayout() {
  const { isAdmin, loading, session } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!session) { navigate({ to: "/auth" }); return; }
  }, [loading, session, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-navy">লোড হচ্ছে...</div>;
  if (!session) return null;
  if (!isAdmin) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-5 text-center">
      <div className="text-5xl">🚫</div>
      <h1 className="text-2xl font-bold text-navy">অননুমোদিত অ্যাক্সেস</h1>
      <p className="text-muted-foreground max-w-md">আপনার অ্যাকাউন্টে অ্যাডমিন অনুমতি নেই। অ্যাডমিনের সাথে যোগাযোগ করুন।</p>
      <button onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); }} className="px-4 py-2 rounded-md bg-navy text-cream text-sm">লগআউট</button>
    </div>
  );

  const signOut = async () => { await supabase.auth.signOut(); toast.success("লগআউট হয়েছে"); navigate({ to: "/" }); };

  return (
    <div lang="bn" className="min-h-screen bg-cream-deep flex">
      <aside className="w-64 shrink-0 bg-navy-deep text-cream flex flex-col fixed inset-y-0 left-0 z-40">
        <div className="px-5 py-5 border-b border-cream/10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-cream/95 ring-2 ring-gold/60 shadow-gold overflow-hidden flex items-center justify-center">
            <img src={clubLogo.url} alt="ফিজিক্স ক্লাব লোগো" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-cream truncate">ফিজিক্স ক্লাব</div>
            <div className="text-[10px] uppercase tracking-wider text-cream/50">Admin · দেবেন্দ্র কলেজ</div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {nav.map(item => {
            const active = item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to);
            return (
              <Link key={item.to} to={item.to} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition ${active ? "bg-gold-gradient text-navy-deep font-semibold shadow-gold" : "text-cream/80 hover:bg-cream/5 hover:text-cream"}`}>
                <item.icon className="w-4 h-4" /> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-cream/10 space-y-1">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 rounded-md text-sm text-cream/70 hover:bg-cream/5"><Home className="w-4 h-4" /> সাইটে ফিরে যান</Link>
          <button onClick={signOut} className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-cream/70 hover:bg-destructive/20 hover:text-destructive"><LogOut className="w-4 h-4" /> লগআউট</button>
        </div>
      </aside>
      <main className="flex-1 ml-64 p-8">
        <Outlet />
      </main>
    </div>
  );
}
