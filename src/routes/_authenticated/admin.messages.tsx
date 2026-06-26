import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AdminPageShell } from "@/components/admin/crud";
import { Trash2, Mail, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/messages")({
  component: Messages,
});

type Msg = { id: string; name: string; email: string; message: string; is_read: boolean; created_at: string };

function Messages() {
  const [list, setList] = useState<Msg[]>([]);
  const load = async () => {
    const { data } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    setList((data as Msg[]) ?? []);
  };
  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await supabase.from("contact_messages").update({ is_read: true }).eq("id", id);
    load();
  };
  const del = async (id: string) => {
    if (!confirm("বার্তাটি মুছে ফেলবেন?")) return;
    await supabase.from("contact_messages").delete().eq("id", id);
    toast.success("মুছে ফেলা হয়েছে");
    load();
  };

  return (
    <AdminPageShell title="যোগাযোগ বার্তা" subtitle="ওয়েবসাইটের কন্টাক্ট ফর্ম থেকে আসা বার্তাসমূহ">
      <div className="space-y-3">
        {list.length === 0 && <p className="text-center text-muted-foreground py-10">এখনো কোনো বার্তা আসেনি।</p>}
        {list.map(m => (
          <div key={m.id} className={`p-5 rounded-2xl border shadow-card ${m.is_read ? "bg-card border-border" : "bg-gold/5 border-gold/40"}`}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <div className="font-bold text-navy">{m.name} {!m.is_read && <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gold text-navy-deep">নতুন</span>}</div>
                <a href={`mailto:${m.email}`} className="text-sm text-muted-foreground hover:text-navy inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {m.email}</a>
              </div>
              <div className="flex items-center gap-1">
                {!m.is_read && <button onClick={() => markRead(m.id)} className="p-1.5 rounded-md hover:bg-secondary text-emerald-600" title="পঠিত হিসেবে চিহ্নিত করুন"><CheckCircle2 className="w-4 h-4" /></button>}
                <button onClick={() => del(m.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <p className="text-sm text-foreground whitespace-pre-wrap">{m.message}</p>
            <div className="text-xs text-muted-foreground mt-2">{new Date(m.created_at).toLocaleString("bn-BD")}</div>
          </div>
        ))}
      </div>
    </AdminPageShell>
  );
}
