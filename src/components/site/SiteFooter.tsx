import { useEffect, useState } from "react";
import { getSetting, type FooterSettings } from "@/lib/api";

export default function SiteFooter() {
  const [f, setF] = useState<FooterSettings | null>(null);
  useEffect(() => { getSetting<FooterSettings>("footer").then(setF); }, []);
  return (
    <footer className="bg-navy-deep text-cream pt-16 pb-8 px-5 mt-0">
      <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10">
        <div>
          <div className="text-2xl font-bold text-gradient-gold mb-2">ফিজিক্স ক্লাব</div>
          <p className="text-cream/70 text-sm leading-relaxed">{f?.tagline}</p>
        </div>
        <div>
          <h4 className="text-gold-light font-semibold mb-3 text-sm uppercase tracking-wider">দ্রুত লিঙ্ক</h4>
          <ul className="space-y-2 text-sm text-cream/75">
            {["সম্পর্কে","সদস্য","ইভেন্ট","গ্যালারি","যোগাযোগ"].map(l => <li key={l}>{l}</li>)}
          </ul>
        </div>
        <div>
          <h4 className="text-gold-light font-semibold mb-3 text-sm uppercase tracking-wider">প্রতিষ্ঠান</h4>
          <p className="text-sm text-cream/75 leading-relaxed">সরকারি দেবেন্দ্র কলেজ<br/>পদার্থবিদ্যা বিভাগ<br/>মানিকগঞ্জ, বাংলাদেশ</p>
        </div>
      </div>
      <div className="max-w-6xl mx-auto mt-12 pt-6 border-t border-cream/10 text-center text-xs text-cream/55">
        {f?.copyright}
      </div>
    </footer>
  );
}
