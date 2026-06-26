import { Link, useNavigate } from "@tanstack/react-router";
import { useIsAdmin } from "@/hooks/use-admin";
import { supabase } from "@/integrations/supabase/client";
import { LogIn, Shield, Menu, X, User as UserIcon, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import clubLogo from "@/assets/club-logo.jpg.asset.json";
import { toast } from "sonner";

const links = [
  { id: "home", label: "হোম" },
  { id: "about", label: "পরিচিতি" },
  { id: "members", label: "সদস্য" },
  { id: "registered", label: "নিবন্ধিত" },
  { id: "achievements", label: "অর্জন" },
  { id: "notice", label: "নোটিশ" },
  { id: "events", label: "ইভেন্ট" },
  { id: "gallery", label: "গ্যালারি" },
  { id: "contact", label: "যোগাযোগ" },
];

export default function SiteNav() {
  const { session, isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = () => setUserMenu(false);
    if (userMenu) {
      window.addEventListener("click", close);
      return () => window.removeEventListener("click", close);
    }
  }, [userMenu]);

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("লগ আউট হয়েছে");
    navigate({ to: "/" });
  };

  const initial = (session?.user.email?.[0] ?? "U").toUpperCase();

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || open ? "bg-cream/90 backdrop-blur-xl border-b border-border/60 shadow-card" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
        <a href="#home" className="flex items-center gap-2 group" onClick={() => setOpen(false)}>
          <div className="relative w-10 h-10 rounded-full bg-cream ring-2 ring-gold/60 overflow-hidden shadow-gold group-hover:rotate-[360deg] transition-transform duration-700">
            <img src={clubLogo.url} alt="ফিজিক্স ক্লাব লোগো" className="w-full h-full object-contain" />
          </div>
          <div className="leading-tight">
            <div className={`font-bold text-base ${scrolled || open ? "text-navy" : "text-cream"}`}>ফিজিক্স ক্লাব</div>
            <div className={`text-[10px] uppercase tracking-[0.18em] ${scrolled || open ? "text-muted-foreground" : "text-cream/70"}`}>Physics Club</div>
          </div>
        </a>

        <div className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <a key={l.id} href={`#${l.id}`}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${scrolled ? "text-navy/80 hover:text-navy hover:bg-cream-deep" : "text-cream/85 hover:text-cream hover:bg-cream/10"}`}>
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {session ? (
            <div className="relative">
              <button onClick={(e) => { e.stopPropagation(); setUserMenu(v => !v); }}
                className="flex items-center gap-2 px-2 py-1.5 rounded-full bg-navy text-cream hover:bg-navy-deep transition shadow-card">
                <span className="w-7 h-7 rounded-full bg-gold-gradient text-navy-deep flex items-center justify-center text-sm font-bold">{initial}</span>
                <span className="hidden sm:inline text-sm pr-1.5">আমার</span>
              </button>
              {userMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-card border border-border rounded-xl shadow-elegant overflow-hidden text-sm" onClick={e => e.stopPropagation()}>
                  <Link to="/profile" onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-navy hover:bg-secondary">
                    <UserIcon className="w-4 h-4" /> আমার প্রোফাইল
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-navy hover:bg-secondary border-t border-border">
                      <Shield className="w-4 h-4 text-gold" /> অ্যাডমিন প্যানেল
                    </Link>
                  )}
                  <button onClick={signOut}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-destructive hover:bg-destructive/10 border-t border-border">
                    <LogOut className="w-4 h-4" /> লগ আউট
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth" className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-gold-gradient text-navy-deep text-sm font-semibold hover:opacity-90 shadow-gold">
              <LogIn className="w-4 h-4" /> লগইন
            </Link>
          )}

          <button className={`lg:hidden p-2 rounded-md ${scrolled || open ? "text-navy hover:bg-cream-deep" : "text-cream hover:bg-cream/10"}`}
            onClick={() => setOpen(v => !v)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden border-t border-border/60 bg-cream/95 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-5 py-3 grid grid-cols-2 gap-1">
            {links.map(l => (
              <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)}
                className="px-3 py-2.5 rounded-md text-sm font-medium text-navy/85 hover:bg-cream-deep">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
