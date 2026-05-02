/**
 * Editorial Botanic Clinic — Hero
 * Asimetrik iki sütun: solda büyük editoryal başlık, sağda portre + ince meta.
 */
import { ArrowDown, Phone, MapPin } from "lucide-react";

const PORTRAIT =
  "https://d2xsxph8kpxj0f.cloudfront.net/310419663031762455/DVgiHaRpLbTSaC5dkmTzkN/../../ilknur-bostanci-portre-1_4d6856c7.jpg";
// fallback to direct upload path
const PORTRAIT_DIRECT = "/manus-storage/ilknur-bostanci-portre-1_4d6856c7.jpg";
const LEAVES =
  "https://d2xsxph8kpxj0f.cloudfront.net/310419663031762455/DVgiHaRpLbTSaC5dkmTzkN/botanic-leaves-RRLG6ip75sng4yJQdKAPJZ.webp";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 md:pt-36 lg:pt-44 pb-16 md:pb-24">
      {/* botanik dekor */}
      <img
        src={LEAVES}
        alt=""
        aria-hidden
        className="pointer-events-none absolute -top-10 right-[-6%] w-[42vw] max-w-[640px] opacity-25 rotate-[18deg] hidden md:block"
      />

      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          {/* Sol: editoryal başlık */}
          <div className="lg:col-span-7 fade-up fade-up-1">
            <div className="flex items-center gap-3 mb-8">
              <span className="hairline w-12" />
              <span className="label-eyebrow">
                Çocuk Alerji · İmmünoloji · Göğüs
              </span>
            </div>

            <h1 className="font-display-tight text-[var(--color-ink)] text-[clamp(2.6rem,7.2vw,6rem)] leading-[0.95]">
              <span className="block">Çocuğunuzun</span>
              <span className="block italic text-[var(--color-moss)]" style={{ fontWeight: 400 }}>
                nefesi&nbsp;&amp;&nbsp;bağışıklığı
              </span>
              <span className="block">için sakin bir el.</span>
            </h1>

            <p className="mt-8 max-w-xl text-[var(--color-ink)]/75 text-base md:text-lg leading-relaxed">
              <span className="font-display italic text-[var(--color-moss)]">Prof. Dr. İlknur Bostancı</span>{" "}
              Çankaya, Ankara'daki muayenehanesinde 35 yılı aşkın klinik
              deneyimini bütüncül, kanıta dayalı ve çocuğa özgü bir
              yaklaşımla bir araya getirir. Astım, alerji, atopik dermatit,
              besin alerjisi ve çocuk göğüs hastalıkları için randevu
              alabilirsiniz.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4 fade-up fade-up-3">
              <a href="#iletisim" className="btn-primary">
                <Phone className="w-4 h-4" strokeWidth={1.6} />
                Randevu için arayın
              </a>
              <a href="#hizmetler" className="btn-ghost">
                Hizmetleri inceleyin
                <ArrowDown className="w-4 h-4" strokeWidth={1.6} />
              </a>
            </div>

            <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-6 max-w-xl fade-up fade-up-4">
              <Stat num="35+" label="Yıl klinik deneyim" />
              <Stat num="180+" label="Hasta görüşü" />
              <Stat num="120+" label="Bilimsel yayın" />
            </div>
          </div>

          {/* Sağ: portre */}
          <div className="lg:col-span-5 relative fade-up fade-up-2">
            <div className="relative aspect-[4/5] w-full max-w-[460px] ml-auto">
              <div className="absolute -inset-4 border border-[oklch(0.36_0.045_153/0.25)] rounded-[2px] -z-10" />
              <div className="absolute -bottom-3 -left-3 w-2/3 h-12 bg-[var(--color-rust)]/85 rounded-[2px] -z-10" />
              <img
                src={PORTRAIT_DIRECT}
                alt="Prof. Dr. İlknur Bostancı portresi"
                className="w-full h-full object-cover rounded-[2px] grayscale-[0.05] contrast-[1.02]"
                loading="eager"
              />
              {/* Caption */}
              <div className="absolute -bottom-12 right-0 max-w-[260px] text-right">
                <div className="label-section-num">— Çankaya, Ankara</div>
                <div className="font-display italic text-[var(--color-ink)]/75 text-sm mt-1">
                  Mustafa Kemal Mah., Deniz Life Plaza
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* alt şerit */}
        <div className="mt-24 md:mt-32 flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-t border-[oklch(0.36_0.045_153/0.18)] pt-6">
          <div className="flex items-center gap-3 text-[var(--color-ink)]/70">
            <MapPin className="w-4 h-4 text-[var(--color-moss)]" strokeWidth={1.5} />
            <span className="text-sm">
              Mustafa Kemal Mah. 2139. Cad. Deniz Life Plaza, No:15 D:11, Çankaya
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs label-eyebrow">
            <span>Pzt–Cum · Randevu ile</span>
            <span className="hidden md:inline opacity-50">·</span>
            <span className="hidden md:inline">Yüz yüze ve online</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ num, label }: { num: string; label: string }) {
  return (
    <div>
      <div className="font-display text-3xl md:text-4xl text-[var(--color-moss)]" style={{ fontWeight: 500 }}>
        {num}
      </div>
      <div className="text-xs text-[var(--color-ink)]/65 mt-1 leading-snug">
        {label}
      </div>
    </div>
  );
}
