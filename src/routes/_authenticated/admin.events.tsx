import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/events")({
  component: () => <CrudPage config={{
    table: "events",
    title: "ইভেন্ট",
    orderBy: { col: "event_date" },
    fields: [
      { name: "title", label: "শিরোনাম", required: true },
      { name: "event_date", label: "তারিখ", type: "date", required: true },
      { name: "location", label: "স্থান" },
      { name: "description", label: "বিস্তারিত", type: "textarea" },
    ],
    defaults: { title: "", event_date: "", location: "", description: "" },
    columns: [
      { label: "তারিখ", render: r => new Date(r.event_date as string).toLocaleDateString("bn-BD") },
      { label: "শিরোনাম", render: r => <span className="font-medium text-navy">{r.title as string}</span> },
      { label: "স্থান", render: r => <span className="text-muted-foreground">{(r.location as string) ?? "—"}</span> },
    ],
  }} />,
});
