/**
 * Editorial Botanic Clinic — FAQ
 * Editoryal accordion: ince çizgiler, serif sorular, sade gövde.
 */
import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import SectionHeader from "./SectionHeader";

const FAQ = [
  {
    q: "Randevu nasıl alabilirim?",
    a: "Muayenehanemize +90 530 245 42 26 numaralı telefondan ulaşabilir; sekreterimiz size uygun bir saat planlar. Online danışmanlık talepleriniz için de aynı numara üzerinden iletişime geçebilirsiniz.",
  },
  {
    q: "İlk muayeneye gelirken neleri yanımda getirmeliyim?",
    a: "Çocuğunuzun aşı kartı, daha önce yapılmış kan/alerji testleri, kullandığı ilaçların listesi ve varsa önceki radyolojik incelemelerin raporları görüşmeyi hızlandırır.",
  },
  {
    q: "Hangi yaş grubuna hizmet veriyorsunuz?",
    a: "0–18 yaş aralığındaki tüm çocuk ve adolesanlar muayene kabul etmektedir. Yenidoğan döneminden itibaren atopik dermatit, besin alerjisi gibi sık karşılaşılan tabloların değerlendirilmesi mümkündür.",
  },
  {
    q: "Sigortayı kabul ediyor musunuz?",
    a: "Muayenehane özel olarak hizmet vermekte olup özel sağlık sigortaları için iade işlemleri yapılabilmektedir. Ayrıntılar için randevu öncesinde lütfen bilgi alınız.",
  },
  {
    q: "Online görüşme mümkün mü?",
    a: "Şehir dışından başvuran ya da kontrol amacıyla görüşmek isteyen aileler için uygun vakalarda online danışmanlık seçeneği sunulmaktadır.",
  },
  {
    q: "Acil bir durumda ne yapmalıyım?",
    a: "Anafilaksi şüphesi, ciddi nefes darlığı veya yaygın ürtiker gibi tabloda mutlaka 112 Acil Sağlık Hizmetleri'ne ulaşınız ya da en yakın çocuk acil servisine başvurunuz.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="sss" className="relative py-24 md:py-32 bg-[oklch(0.918_0.025_80/0.55)]">
      <div className="container">
        <SectionHeader
          num="04"
          eyebrow="Sıkça Sorulanlar"
          title={
            <>
              <span>Aklınızdaki ilk</span>{" "}
              <span className="italic text-[var(--color-moss)]" style={{ fontWeight: 400 }}>
                pratik sorulara
              </span>{" "}
              <span>kısa yanıtlar.</span>
            </>
          }
        />
        <div className="mt-14 max-w-4xl">
          <ul className="border-t border-[oklch(0.36_0.045_153/0.25)]">
            {FAQ.map((f, i) => {
              const isOpen = open === i;
              return (
                <li
                  key={f.q}
                  className="border-b border-[oklch(0.36_0.045_153/0.25)]"
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="w-full text-left flex items-start justify-between gap-6 py-6 group"
                  >
                    <div className="flex items-baseline gap-5 md:gap-8">
                      <span className="font-mono text-xs text-[var(--color-rust)] tracking-wider pt-2">
                        Q·{String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-xl md:text-2xl text-[var(--color-ink)] leading-tight">
                        {f.q}
                      </h3>
                    </div>
                    <span className="shrink-0 mt-2 text-[var(--color-moss)] transition-transform">
                      {isOpen ? (
                        <Minus className="w-5 h-5" strokeWidth={1.5} />
                      ) : (
                        <Plus className="w-5 h-5" strokeWidth={1.5} />
                      )}
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-500 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100 pb-6" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="md:ml-[88px] max-w-2xl text-[var(--color-ink)]/75 leading-relaxed">
                        {f.a}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
