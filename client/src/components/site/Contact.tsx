/**
 * Editorial Botanic Clinic — Contact
 * Sol: editorial bilgi kartı (adres, telefon, saatler).
 * Sağ: gömülü harita (iframe).
 */
import { Phone, MapPin, Clock, Instagram, MessageCircle } from "lucide-react";
import SectionHeader from "./SectionHeader";

const MAP_QUERY =
  "Mustafa Kemal Mah 2139. Cad Deniz Life Plaza No:15 Çankaya Ankara";
const MAP_SRC = `https://www.google.com/maps?q=${encodeURIComponent(
  MAP_QUERY
)}&output=embed`;

export default function Contact() {
  return (
    <section id="iletisim" className="relative py-24 md:py-32">
      <div className="container">
        <SectionHeader
          num="05"
          eyebrow="İletişim & Randevu"
          title={
            <>
              <span>Çankaya'daki</span>{" "}
              <span className="italic text-[var(--color-moss)]" style={{ fontWeight: 400 }}>
                muayenehanede
              </span>{" "}
              <span>sizi bekliyoruz.</span>
            </>
          }
          intro="Telefon ya da WhatsApp üzerinden ulaşarak randevunuzu kolayca planlayabilirsiniz."
        />

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sol: bilgi kartı */}
          <div className="lg:col-span-5 space-y-10">
            <Block
              icon={MapPin}
              eyebrow="Adres"
              primary="Mustafa Kemal Mah. 2139. Cad."
              secondary="Deniz Life Plaza, No:15 D:11, 06530 Çankaya / Ankara"
            />
            <Block
              icon={Phone}
              eyebrow="Telefon"
              primary={
                <a href="tel:+905302454226" className="link-underline">
                  +90 (530) 245 42 26
                </a>
              }
              secondary="Hafta içi 09:00 – 18:00 arası ulaşabilirsiniz."
            />
            <Block
              icon={Clock}
              eyebrow="Çalışma Saatleri"
              primary="Pazartesi – Cuma · 10:00 – 18:00"
              secondary="Cumartesi: yalnızca önceden onaylanmış randevularla"
            />
            <Block
              icon={MessageCircle}
              eyebrow="WhatsApp & Online"
              primary={
                <a
                  href="https://wa.me/905302454226"
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline"
                >
                  Mesaj göndererek bilgi alın
                </a>
              }
              secondary="Uygun vakalarda online danışmanlık seçeneği sunulmaktadır."
            />
            <Block
              icon={Instagram}
              eyebrow="Sosyal Medya"
              primary={
                <a
                  href="https://www.instagram.com/cocukalerjigogus/"
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline"
                >
                  @cocukalerjigogus
                </a>
              }
              secondary="Aileler için bilgilendirici içerikler"
            />

            <div className="pt-8 border-t border-[oklch(0.36_0.045_153/0.18)]">
              <a href="tel:+905302454226" className="btn-primary w-full justify-center">
                <Phone className="w-4 h-4" /> Hemen ara
              </a>
            </div>
          </div>

          {/* Sağ: harita */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/5] md:aspect-[4/3] lg:aspect-auto lg:h-full min-h-[480px] rounded-[2px] overflow-hidden border border-[oklch(0.36_0.045_153/0.25)]">
              <iframe
                title="Muayenehane konumu"
                src={MAP_SRC}
                className="absolute inset-0 w-full h-full"
                style={{ border: 0, filter: "saturate(0.85) contrast(0.95)" }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="absolute bottom-4 left-4 bg-[var(--color-cream)]/95 backdrop-blur-sm px-4 py-3 rounded-[2px] max-w-xs">
                <div className="label-section-num mb-1">— Konum</div>
                <div className="font-display text-base text-[var(--color-ink)] leading-tight">
                  Deniz Life Plaza
                </div>
                <div className="text-xs text-[var(--color-ink)]/70 mt-0.5">
                  Mustafa Kemal Mah. 2139. Cad. No:15
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Block({
  icon: Icon,
  eyebrow,
  primary,
  secondary,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  eyebrow: string;
  primary: React.ReactNode;
  secondary?: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[40px_1fr] gap-5 items-start">
      <span className="w-10 h-10 rounded-full bg-[oklch(0.36_0.045_153/0.08)] flex items-center justify-center text-[var(--color-moss)]">
        <Icon className="w-4 h-4" strokeWidth={1.5} />
      </span>
      <div>
        <div className="label-eyebrow text-[10px] mb-1">{eyebrow}</div>
        <div className="font-display text-xl md:text-2xl text-[var(--color-ink)] leading-tight">
          {primary}
        </div>
        {secondary && (
          <div className="text-sm text-[var(--color-ink)]/65 mt-1.5 leading-relaxed">
            {secondary}
          </div>
        )}
      </div>
    </div>
  );
}
