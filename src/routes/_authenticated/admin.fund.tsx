import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/fund")({
  component: () => <CrudPage config={{
    table: "fund_entries",
    title: "ফান্ড ও হিসাব",
    subtitle: "আয় ও ব্যয়ের এন্ট্রি",
    orderBy: { col: "entry_date", ascending: false },
    fields: [
      { name: "entry_date", label: "তারিখ", type: "date", required: true },
      { name: "entry_type", label: "ধরন", type: "select", options: ["income", "expense"], required: true },
      { name: "description", label: "বিবরণ", required: true },
      { name: "amount", label: "পরিমাণ (৳)", type: "number", required: true },
    ],
    defaults: { entry_date: "", entry_type: "income", description: "", amount: 0 },
    columns: [
      { label: "তারিখ", render: r => new Date(r.entry_date as string).toLocaleDateString("bn-BD") },
      { label: "বিবরণ", render: r => r.description as string },
      { label: "ধরন", render: r => <span className={`px-2 py-0.5 text-xs rounded-full ${r.entry_type === "income" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-destructive"}`}>{r.entry_type === "income" ? "আয়" : "ব্যয়"}</span> },
      { label: "পরিমাণ", render: r => <span className="font-semibold">৳ {Number(r.amount).toLocaleString("bn-BD")}</span> },
    ],
  }} />,
});
