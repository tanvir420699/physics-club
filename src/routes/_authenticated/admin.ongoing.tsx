import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/ongoing")({
  component: () => <CrudPage config={{
    table: "ongoing_activities",
    title: "চলমান কার্যক্রম",
    orderBy: { col: "sort_order" },
    fields: [
      { name: "title", label: "শিরোনাম", required: true },
      { name: "description", label: "বিস্তারিত", type: "textarea" },
      { name: "progress", label: "অগ্রগতি (%)", type: "number" },
      { name: "sort_order", label: "ক্রম", type: "number" },
    ],
    defaults: { title: "", description: "", progress: 0, sort_order: 0 },
    columns: [
      { label: "শিরোনাম", render: r => <span className="font-medium text-navy">{r.title as string}</span> },
      { label: "অগ্রগতি", render: r => (
        <div className="flex items-center gap-2 w-40">
          <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden"><div className="h-full bg-gold-gradient" style={{ width: `${r.progress as number}%` }} /></div>
          <span className="text-xs font-semibold text-navy">{r.progress as number}%</span>
        </div>
      )},
    ],
  }} />,
});
