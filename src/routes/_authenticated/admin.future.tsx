import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/future")({
  component: () => <CrudPage config={{
    table: "future_plans",
    title: "ভবিষ্যৎ পরিকল্পনা",
    orderBy: { col: "sort_order" },
    fields: [
      { name: "title", label: "শিরোনাম", required: true },
      { name: "description", label: "বিস্তারিত", type: "textarea" },
      { name: "sort_order", label: "ক্রম", type: "number" },
    ],
    defaults: { title: "", description: "", sort_order: 0 },
    columns: [
      { label: "শিরোনাম", render: r => <span className="font-medium text-navy">{r.title as string}</span> },
      { label: "বিস্তারিত", render: r => <span className="text-muted-foreground">{(r.description as string)?.slice(0, 100)}…</span> },
    ],
  }} />,
});
