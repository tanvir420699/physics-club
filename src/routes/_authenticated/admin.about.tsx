import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/about")({
  component: () => <CrudPage config={{
    table: "about_cards",
    title: "পরিচিতি কার্ড",
    subtitle: "হোম পেজের 'ক্লাব পরিচিতি' সেকশন",
    orderBy: { col: "sort_order" },
    fields: [
      { name: "icon", label: "আইকন (ইমোজি)", placeholder: "🔬", required: true },
      { name: "title", label: "শিরোনাম", required: true },
      { name: "description", label: "বিবরণ", type: "textarea", required: true },
      { name: "sort_order", label: "ক্রম", type: "number" },
    ],
    defaults: { icon: "🔬", title: "", description: "", sort_order: 0 },
    columns: [
      { label: "আইকন", render: r => <span className="text-2xl">{r.icon as string}</span> },
      { label: "শিরোনাম", render: r => <span className="font-medium text-navy">{r.title as string}</span> },
      { label: "বিবরণ", render: r => <span className="text-muted-foreground">{(r.description as string)?.slice(0, 80)}…</span> },
    ],
  }} />,
});
