/**
 * Editorial Botanic Clinic — Services
 * Editoryal kart ızgarası: numaralı, ince ayraçlı, sıcak vurgulu.
 */
import SectionHeader from "./SectionHeader";
import {
  Wind,
  Sprout,
  Apple,
  Baby,
  PillBottle,
  AlertTriangle,
  Activity,
  ShieldCheck,
} from "lucide-react";

const SERVICES = [
  {
    icon: Wind,
    title: "Çocukluk Çağı Astımı",
    text: "Tekrarlayan hışıltı, kronik öksürük ve egzersizle tetiklenen nefes darlığında basamaklı, kişiye özel tedavi planı.",
  },
  {
    icon: Sprout,
    title: "Solunum Yolu Alerjileri",
    text: "Ev tozu akarı, polen, küf ve evcil hayvan alerjenlerine bağlı alerjik nezle ve astımın tanısı.",
  },
  {
    icon: Apple,
    title: "Besin Alerjileri",
    text: "İnek sütü, yumurta, fındık ve diğer besinlere bağlı IgE ve IgE‑dışı reaksiyonların değerlendirilmesi; oral yükleme testleri.",
  },
  {
    icon: Baby,
    title: "Atopik Dermatit",
    text: "Bebek ve çocuklarda deri bariyer onarımı, tetikleyicilerin saptanması, basamaklı topikal tedavi.",
  },
  {
    icon: PillBottle,
    title: "İlaç Alerjisi",
    text: "Penisilin başta olmak üzere antibiyotiklere ve diğer ilaçlara karşı şüpheli reaksiyonların tanısal değerlendirilmesi.",
  },
  {
    icon: AlertTriangle,
    title: "Anafilaksi & Ürtiker",
    text: "Acil eylem planı hazırlığı, otoenjektör eğitimi ve kronik ürtikerin uzun dönem yönetimi.",
  },
  {
    icon: Activity,
    title: "Çocuk Göğüs Hastalıkları",
    text: "Tekrarlayan akciğer enfeksiyonları, kronik öksürük ve vokal kord disfonksiyonu değerlendirmesi.",
  },
  {
    icon: ShieldCheck,
    title: "Pediatrik İmmünoloji",
    text: "Sık enfeksiyon geçiren çocuklarda primer immün yetmezliklerin değerlendirilmesi ve yönetimi.",
  },
];

const TESTS = [
  "Deri prick testi (alerjen paneli)",
  "Yama (patch) testi — kontakt dermatit ve ilaç reaksiyonları",
  "Spesifik IgE ve gıda alerji testleri",
  "Solunum fonksiyon testleri (spirometri)",
  "Oral besin yükleme testi",
  "İlaç provokasyon testi (penisilin dahil)",
  "Subkütan immünoterapi (alerji aşısı)",
  "Çocukluk çağı aşı programı planlaması",
  "Nebülizatör tedavisi ve inhaler eğitimi",
  "Online danışmanlık (uygun vakalarda)",
];

export default function Services() {
  return (
    <section
      id="hizmetler"
      className="relative py-24 md:py-32 bg-[oklch(0.918_0.025_80/0.55)]"
    >
      <div className="container">
        <SectionHeader
          num="02"
          eyebrow="Klinik Alanlar"
          title={
            <>
              <span className="italic text-[var(--color-moss)]" style={{ fontWeight: 400 }}>
                Çocuğunuzun
              </span>{" "}
              <span>her nefesinde yanında olan bir uzmanlık.</span>
            </>
          }
          intro="Çankaya'daki muayenehanede sıkça başvurulan klinik tablolar ve uygulanan tanı–tedavi yöntemleri."
        />

        {/* kart ızgarası */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[oklch(0.36_0.045_153/0.18)] border border-[oklch(0.36_0.045_153/0.18)] rounded-[2px] overflow-hidden">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
              <article
                key={s.title}
                className="bg-[var(--color-cream)] p-7 md:p-8 flex flex-col gap-5 group transition-colors hover:bg-[oklch(0.951_0.018_84/0.6)]"
              >
                <div className="flex items-center justify-between">
                  <span className="label-section-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    className="w-5 h-5 text-[var(--color-moss)] group-hover:text-[var(--color-rust)] transition-colors"
                    strokeWidth={1.4}
                  />
                </div>
                <h3 className="font-display text-xl md:text-2xl text-[var(--color-ink)] leading-tight">
                  {s.title}
                </h3>
                <p className="text-sm text-[var(--color-ink)]/70 leading-relaxed">
                  {s.text}
                </p>
              </article>
            );
          })}
        </div>

        {/* testler & uygulamalar */}
        <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 mb-4">
              <span className="label-section-num">02 · b</span>
              <span className="hairline w-12" />
            </div>
            <h3 className="font-display text-3xl md:text-4xl text-[var(--color-ink)] leading-tight">
              Tanı ve uygulama{" "}
              <span className="italic text-[var(--color-moss)]" style={{ fontWeight: 400 }}>
                yelpazesi
              </span>
            </h3>
            <p className="mt-4 text-[var(--color-ink)]/70 leading-relaxed">
              Hangi muayene veya testin sizin çocuğunuza uygun olduğunu, ön
              görüşme sonrasında birlikte planlıyoruz.
            </p>
          </div>
          <ul className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
            {TESTS.map((t, i) => (
              <li
                key={t}
                className="flex items-baseline gap-4 border-b border-[oklch(0.36_0.045_153/0.15)] pb-3"
              >
                <span className="font-mono text-xs text-[var(--color-rust)] tracking-wider">
                  T·{String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[var(--color-ink)]/85 text-[0.95rem]">
                  {t}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
