import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/admin/crud";
export const Route = createFileRoute("/_authenticated/admin/gallery")({
  component: () => <CrudPage config={{
    table: "gallery_items",
    title: "গ্যালারি",
    subtitle: "ছবির URL পেস্ট করে যুক্ত করুন",
    orderBy: { col: "created_at", ascending: false },
    fields: [
      { name: "photo_url", label: "ছবির URL", type: "url", required: true, placeholder: "https://..." },
      { name: "caption", label: "ক্যাপশন" },
      { name: "album", label: "অ্যালবাম", type: "select", options: ["অনুষ্ঠান","সেমিনার","প্রতিযোগিতা","ভ্রমণ","অন্যান্য"] },
      { name: "taken_on", label: "তারিখ", type: "date" },
    ],
    defaults: { photo_url: "", caption: "", album: "অন্যান্য", taken_on: "" },
    columns: [
      { label: "ছবি", render: r => <img src={r.photo_url as string} alt="" className="w-14 h-14 object-cover rounded-md border border-border" /> },
      { label: "ক্যাপশন", render: r => <span className="font-medium text-navy">{(r.caption as string) ?? "—"}</span> },
      { label: "অ্যালবাম", render: r => <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-navy">{r.album as string}</span> },
    ],
  }} />,
});
