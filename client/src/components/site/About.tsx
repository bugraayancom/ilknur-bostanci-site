/**
 * Editorial Botanic Clinic — About
 * Solda hekim hakkında editorial pasaj, sağda küçük still life + akademik özet.
 */
import SectionHeader from "./SectionHeader";

const STILL_LIFE = "/manus-storage/clinic-still-life.jpg";
// fallback to compressed cdn URL
const STILL_LIFE_CDN =
  "https://d2xsxph8kpxj0f.cloudfront.net/310419663031762455/DVgiHaRpLbTSaC5dkmTzkN/clinic-still-life-NqzTN7cjoYhtNejbochMyT.webp";

const TIMELINE = [
  ["1988", "Ankara Üniversitesi Tıp Fakültesi mezuniyeti"],
  ["2000", "Gazi Üniversitesi — Çocuk Sağlığı ve Hastalıkları Uzmanlığı"],
  ["—", "Pamukkale Üniversitesi · Yardımcı Doçent Doktor"],
  ["—", "Gazi Üniversitesi · Çocuk Alerji Yan Dal Uzmanlığı"],
  ["—", "Ankara EAH · Çocuk Alerji Klinik Şef Yardımcılığı"],
  ["—", "Dr. Sami Ulus EAH · Çocuk Alerji Klinik Şefi"],
  ["—", "Çocuk Göğüs Hastalıkları Uzmanlık Belgesi"],
  ["—", "Sağlık Bilimleri Üniversitesi · Profesör Doktor"],
  ["Bugün", "Yüksek İhtisas Üniversitesi Tıp Fakültesi · Öğretim Üyesi"],
];

export default function About() {
  return (
    <section id="hakkinda" className="relative py-24 md:py-32">
      <div className="container">
        <SectionHeader
          num="01"
          eyebrow="Hekim"
          title={
            <>
              <span>Çocukları yalnızca semptomlarıyla değil;</span>{" "}
              <span className="italic text-[var(--color-moss)]" style={{ fontWeight: 400 }}>
                aileleri ve yaşam çevreleriyle birlikte
              </span>{" "}
              <span>değerlendiren bir hekim.</span>
            </>
          }
        />

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Sol: pasaj */}
          <article className="lg:col-span-7 space-y-6 text-[var(--color-ink)]/85 text-[1.02rem] md:text-[1.08rem] leading-[1.75]">
            <p className="first-letter:font-display first-letter:text-6xl first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[var(--color-moss)]">
              Prof. Dr. İlknur Bostancı, çocukluk çağı astım, alerji ve
              immünoloji hastalıklarının tanı ve tedavisinde Türkiye'nin
              yetiştirdiği deneyimli isimlerden biridir. 1988'de Ankara
              Üniversitesi Tıp Fakültesi'nden mezun olduktan sonra Gazi
              Üniversitesi'nde çocuk sağlığı ve hastalıkları uzmanlığı ile
              çocuk alerji yan dal eğitimini tamamlamış; akademik kariyerine
              Pamukkale Üniversitesi'nde yardımcı doçent olarak başlamıştır.
            </p>
            <p>
              Ankara Hastanesi'nde klinik şef yardımcılığı ve uzun yıllar
              Dr. Sami Ulus Kadın Doğum, Çocuk Sağlığı ve Hastalıkları Eğitim
              ve Araştırma Hastanesi'nde Çocuk Alerji Klinik Şefliği
              görevlerinde bulunmuş; ayrıca Çocuk Göğüs Hastalıkları
              uzmanlık belgesini almıştır. Sağlık Bilimleri Üniversitesi'nde
              profesörlük unvanı aldıktan sonra bugün{" "}
              <span className="font-display italic text-[var(--color-moss)]">
                Yüksek İhtisas Üniversitesi Tıp Fakültesi
              </span>{" "}
              Çocuk Sağlığı ve Hastalıkları Anabilim Dalı'nda öğretim üyesi
              olarak hekim adayları yetiştirmeye devam etmektedir.
            </p>
            <p>
              Çankaya'daki muayenehanesinde özellikle astım, alerjik
              öksürük, atopik dermatit, besin alerjileri, anafilaksi, ilaç
              alerjisi ve solunum yolu hastalıkları üzerine hizmet sunar.
              Yaklaşımının merkezinde, az ilaçla, çocuğa ve aileye uzun
              vadede iyi gelen bir tedavi planı kurmak yer alır.
            </p>

            {/* Akademik mini şerit */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[oklch(0.36_0.045_153/0.18)] pt-8">
              <Mini num="1.435" label="Toplam atıf" />
              <Mini num="21" label="h‑endeksi" />
              <Mini num="45" label="i10‑endeksi" />
            </div>
            <p className="text-xs text-[var(--color-ink)]/55 -mt-2">
              Kaynak: Google Akademik profili.
            </p>
          </article>

          {/* Sağ: still life + zaman çizelgesi */}
          <aside className="lg:col-span-5 space-y-10">
            <div className="relative">
              <img
                src={STILL_LIFE}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = STILL_LIFE_CDN;
                }}
                alt="Muayenehaneden bir köşe"
                className="w-full aspect-[3/4] object-cover rounded-[2px]"
              />
              <div className="absolute -bottom-3 -right-3 w-1/2 h-12 border border-[var(--color-moss)] rounded-[2px] -z-10" />
            </div>

            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="label-section-num">Kariyer</span>
                <span className="hairline flex-1" />
              </div>
              <ol className="space-y-4">
                {TIMELINE.map(([year, text]) => (
                  <li
                    key={text}
                    className="grid grid-cols-[64px_1fr] gap-4 items-baseline"
                  >
                    <span className="font-mono text-xs text-[var(--color-rust)] tracking-wider">
                      {year}
                    </span>
                    <span className="text-sm md:text-[0.95rem] text-[var(--color-ink)]/80 leading-snug">
                      {text}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Mini({ num, label }: { num: string; label: string }) {
  return (
    <div>
      <div className="font-display text-2xl text-[var(--color-moss)]" style={{ fontWeight: 500 }}>
        {num}
      </div>
      <div className="text-[0.72rem] uppercase tracking-[0.18em] text-[var(--color-ink)]/55 mt-1">
        {label}
      </div>
    </div>
  );
}
