/**
 * Editorial Botanic Clinic — Testimonials
 * Editoryal alıntı kartları, krem üzerinde, ince ayraçlı.
 */
import SectionHeader from "./SectionHeader";

const QUOTES = [
  {
    text: "Oğlumun alerjik astım sürecinde doğru teşhis ve tedaviyle hızlı bir toparlama sağlandı. Süreç boyunca yaklaşımı ve açıklamaları güven vericiydi.",
    author: "C.",
    when: "Mart 2026",
    topic: "Çocuk Alerjisi Randevusu",
  },
  {
    text: "Kızım için astım tanısı konuldu, hocamın tedavisiyle ilk defa hastalıksız tatil geçirdik. Çok mutluyuz.",
    author: "S.",
    when: "Ocak 2026",
    topic: "Astım Takibi",
  },
  {
    text: "Az ilaçla, çocukları sıkmadan muhteşem sonuç alan bir hekim. Besin alerjisi olan oğlum artık süt ve yoğurt yiyebiliyor.",
    author: "G.",
    when: "Ocak 2026",
    topic: "Besin Alerjisi",
  },
  {
    text: "İlk gidişimizde detaylı tetkikler istedi, koruyucu aşıları yaptırdı. Kızım üç yaşından beri takipte; her zaman sabırla ve anlayışla yaklaştı.",
    author: "Ö.",
    when: "Aralık 2025",
    topic: "Uzun Dönem Takip",
  },
  {
    text: "İki oğlum da kronik öksürük yaşıyordu; beş günlük tedaviyle %95 azaldı, çocuklar doktorlarını çok sevdi.",
    author: "Gül",
    when: "Aralık 2025",
    topic: "Kronik Öksürük",
  },
  {
    text: "Kızımın yıllardır geçmeyen egzemanı için başvurduk. Tetikleyicileri tek tek belirleyip basamaklı bir tedavi planladı; iki ay içinde kabarıklıklar belirgin biçimde azaldı.",
    author: "M.",
    when: "Kasım 2025",
    topic: "Atopik Dermatit",
  },
];

export default function Testimonials() {
  return (
    <section className="relative py-24 md:py-32 bg-[var(--color-moss)] text-[var(--color-cream)] overflow-hidden">
      {/* dekor */}
      <div
        aria-hidden
        className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.59 0.13 55 / 0.35), transparent 60%)",
        }}
      />
      <div className="container relative">
        <div className="flex flex-col items-start max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <span className="font-mono text-[0.78rem] tracking-[0.18em] text-[var(--color-cream)]/60">
              03 · b
            </span>
            <span className="hairline w-12" style={{ background: "oklch(0.951 0.018 84 / 0.4)" }} />
            <span className="label-eyebrow text-[var(--color-cream)]/80">
              Hasta Deneyimleri
            </span>
          </div>
          <h2 className="font-display text-[clamp(1.9rem,4vw,3.2rem)] leading-[1.05]">
            <span>Aileler ne paylaşıyor?</span>{" "}
            <span className="italic text-[var(--color-rust-soft)]" style={{ fontWeight: 400 }}>
              Kendi sözleriyle.
            </span>
          </h2>
          <p className="mt-5 text-[var(--color-cream)]/75 max-w-2xl leading-relaxed">
            DoktorTakvimi üzerinden yayımlanan 180'i aşkın hasta görüşünden
            bir seçki. İsimler, gizlilik için yalnızca baş harfleriyle
            paylaşılmıştır.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-cream)]/15">
          {QUOTES.map((q, i) => (
            <figure
              key={i}
              className="bg-[var(--color-moss)] p-7 md:p-8 flex flex-col justify-between gap-6"
            >
              <span className="font-display text-5xl text-[var(--color-rust-soft)] leading-none -mb-2">
                “
              </span>
              <blockquote className="text-[1.02rem] leading-[1.7] text-[var(--color-cream)]/95">
                {q.text}
              </blockquote>
              <figcaption className="flex items-center justify-between text-xs text-[var(--color-cream)]/70 pt-4 border-t border-[var(--color-cream)]/15">
                <span className="font-mono tracking-wider">— {q.author}</span>
                <span>
                  {q.topic} · {q.when}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
