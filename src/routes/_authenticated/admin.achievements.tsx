import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/achievements")({
  component: () => <CrudPage config={{
    table: "achievements",
    title: "অর্জন ও সম্পন্ন কার্যক্রম",
    orderBy: { col: "date", ascending: false },
    fields: [
      { name: "date", label: "তারিখ", type: "date", required: true },
      { name: "title", label: "শিরোনাম", required: true },
      { name: "description", label: "বিস্তারিত", type: "textarea" },
    ],
    defaults: { date: "", title: "", description: "" },
    columns: [
      { label: "তারিখ", render: r => new Date(r.date as string).toLocaleDateString("bn-BD") },
      { label: "শিরোনাম", render: r => <span className="font-medium text-navy">{r.title as string}</span> },
      { label: "বিস্তারিত", render: r => <span className="text-muted-foreground">{(r.description as string)?.slice(0, 80)}…</span> },
    ],
  }} />,
});
