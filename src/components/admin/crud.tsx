/* Generic CRUD helpers for compact admin pages */
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Pencil, Trash2, X, Save } from "lucide-react";
import { toast } from "sonner";

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "select" | "checkbox" | "url";
  options?: string[];
  placeholder?: string;
  required?: boolean;
  rows?: number;
};

export function AdminPageShell({ title, subtitle, children, headerExtra }: { title: string; subtitle?: string; children: ReactNode; headerExtra?: ReactNode }) {
  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-navy">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        {headerExtra}
      </header>
      {children}
    </div>
  );
}

export function Field({ f, value, onChange }: { f: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const base = "w-full px-3 py-2 rounded-md border border-input bg-background outline-none focus:ring-2 focus:ring-ring text-sm";
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5">{f.label}{f.required && <span className="text-destructive"> *</span>}</span>
      {f.type === "textarea" ? (
        <textarea className={base + " resize-none"} rows={f.rows ?? 3} value={(value as string) ?? ""} onChange={e => onChange(e.target.value)} placeholder={f.placeholder} />
      ) : f.type === "select" ? (
        <select className={base} value={(value as string) ?? ""} onChange={e => onChange(e.target.value)}>
          {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : f.type === "checkbox" ? (
        <input type="checkbox" className="w-5 h-5 accent-navy" checked={!!value} onChange={e => onChange(e.target.checked)} />
      ) : f.type === "number" ? (
        <input type="number" className={base} value={(value as number) ?? ""} onChange={e => onChange(e.target.value === "" ? null : Number(e.target.value))} placeholder={f.placeholder} />
      ) : f.type === "date" ? (
        <input type="date" className={base} value={(value as string) ?? ""} onChange={e => onChange(e.target.value)} />
      ) : (
        <input type={f.type === "url" ? "url" : "text"} className={base} value={(value as string) ?? ""} onChange={e => onChange(e.target.value)} placeholder={f.placeholder} />
      )}
    </label>
  );
}

export function FormModal<T extends Record<string, unknown>>({
  open, onClose, title, fields, initial, onSave, columns = 2,
}: { open: boolean; onClose: () => void; title: string; fields: FieldDef[]; initial: T; onSave: (v: T) => Promise<void>; columns?: 1 | 2 }) {
  const [val, setVal] = useState<T>(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setVal(initial); }, [initial, open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-deep/60 backdrop-blur-sm" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="bg-card rounded-2xl shadow-elegant border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card">
          <h3 className="font-bold text-navy text-lg">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-secondary"><X className="w-4 h-4" /></button>
        </div>
        <div className={`p-5 grid gap-4 ${columns === 2 ? "md:grid-cols-2" : ""}`}>
          {fields.map(f => (
            <div key={f.name} className={f.type === "textarea" ? "md:col-span-2" : ""}>
              <Field f={f} value={val[f.name]} onChange={v => setVal({ ...val, [f.name]: v })} />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end gap-2 p-5 border-t border-border bg-secondary/30">
          <button onClick={onClose} className="px-4 py-2 rounded-md border border-border text-sm hover:bg-secondary">বাতিল</button>
          <button disabled={busy} onClick={async () => {
            try { setBusy(true); await onSave(val); onClose(); } catch (e: unknown) { toast.error((e as Error).message); } finally { setBusy(false); }
          }} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy text-cream text-sm font-medium hover:bg-navy-deep disabled:opacity-60">
            <Save className="w-4 h-4" /> {busy ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
          </button>
        </div>
      </div>
    </div>
  );
}

type CrudConfig<T> = {
  table: string;
  title: string;
  subtitle?: string;
  fields: FieldDef[];
  defaults: T;
  orderBy?: { col: string; ascending?: boolean };
  columns: Array<{ label: string; render: (row: T) => ReactNode; className?: string }>;
};

export function CrudPage<T extends Record<string, unknown> & { id?: string }>({ config }: { config: CrudConfig<T> }) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  // Untyped client lets us use a dynamic table name without losing runtime correctness.
  const db = supabase as unknown as {
    from: (t: string) => {
      select: (s: string) => { order: (col: string, opt?: { ascending?: boolean }) => Promise<{ data: unknown; error: { message: string } | null }> } & Promise<{ data: unknown; error: { message: string } | null }>;
      update: (v: Record<string, unknown>) => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
      insert: (v: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
      delete: () => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
    };
  };

  const load = async () => {
    setLoading(true);
    const q = db.from(config.table).select("*");
    const { data, error } = await (config.orderBy ? q.order(config.orderBy.col, { ascending: config.orderBy.ascending ?? true }) : q);
    if (error) toast.error(error.message);
    setRows((data as T[] | null) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  const save = async (v: T) => {
    const payload: Record<string, unknown> = { ...v };
    Object.keys(payload).forEach(k => { if (payload[k] === "") payload[k] = null; });
    if (editing?.id) {
      const { error } = await db.from(config.table).update(payload).eq("id", editing.id);
      if (error) throw new Error(error.message);
      toast.success("আপডেট হয়েছে");
    } else {
      delete payload.id;
      const { error } = await db.from(config.table).insert(payload);
      if (error) throw new Error(error.message);
      toast.success("যোগ করা হয়েছে");
    }
    await load();
  };

  const del = async (id?: string) => {
    if (!id || !confirm("নিশ্চিত মুছে ফেলবেন?")) return;
    const { error } = await db.from(config.table).delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("মুছে ফেলা হয়েছে");
    load();
  };

  return (
    <AdminPageShell title={config.title} subtitle={config.subtitle} headerExtra={
      <button onClick={() => { setEditing(null); setOpen(true); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy text-cream text-sm font-medium hover:bg-navy-deep shadow-card">
        <Plus className="w-4 h-4" /> নতুন যোগ করুন
      </button>
    }>
      <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{config.columns.map(c => <th key={c.label} className={`px-4 py-3 ${c.className ?? ""}`}>{c.label}</th>)}<th className="px-4 py-3 text-right">অ্যাকশন</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={config.columns.length + 1} className="py-10 text-center text-muted-foreground">লোড হচ্ছে...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={config.columns.length + 1} className="py-10 text-center text-muted-foreground">কোনো রেকর্ড নেই।</td></tr>
              ) : rows.map((r, i) => (
                <tr key={(r.id as string) ?? i} className="border-t border-border/60 hover:bg-secondary/30">
                  {config.columns.map(c => <td key={c.label} className={`px-4 py-3 ${c.className ?? ""}`}>{c.render(r)}</td>)}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => { setEditing(r); setOpen(true); }} className="p-1.5 rounded-md hover:bg-secondary text-navy"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => del(r.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive ml-1"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "সম্পাদনা করুন" : "নতুন যোগ করুন"}
        fields={config.fields}
        initial={(editing ?? config.defaults) as T}
        onSave={save}
      />
    </AdminPageShell>
  );
}
