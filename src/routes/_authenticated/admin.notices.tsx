import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
import { Pin } from "lucide-react";
export const Route = createFileRoute("/_authenticated/admin/notices")({
  component: () => <CrudPage config={{
    table: "notices",
    title: "নোটিশ বোর্ড",
    orderBy: { col: "notice_date", ascending: false },
    fields: [
      { name: "title", label: "শিরোনাম", required: true },
      { name: "description", label: "বিস্তারিত", type: "textarea" },
      { name: "notice_date", label: "তারিখ", type: "date" },
      { name: "pinned", label: "পিন করুন?", type: "checkbox" },
    ],
    defaults: { title: "", description: "", notice_date: "", pinned: false },
    columns: [
      { label: "তারিখ", render: r => new Date(r.notice_date as string).toLocaleDateString("bn-BD") },
      { label: "শিরোনাম", render: r => (
        <div className="flex items-center gap-2">
          {r.pinned && <Pin className="w-3.5 h-3.5 text-gold fill-gold" />}
          <span className="font-medium text-navy">{r.title as string}</span>
        </div>
      )},
      { label: "বিস্তারিত", render: r => <span className="text-muted-foreground">{(r.description as string)?.slice(0, 80)}…</span> },
    ],
  }} />,
});
