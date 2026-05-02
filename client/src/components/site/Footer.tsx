/**
 * Editorial Botanic Clinic — Footer
 * Koyu yosun şerit; üstte küçük disclaimer, altta üç sütunlu mini bilgi.
 */
const LEAVES =
  "https://d2xsxph8kpxj0f.cloudfront.net/310419663031762455/DVgiHaRpLbTSaC5dkmTzkN/botanic-corner-V9phN4Q9wYs3tUWGywdx6F.webp";

export default function Footer() {
  return (
    <footer className="relative bg-[var(--color-ink)] text-[var(--color-cream)]/85 pt-20 pb-10 overflow-hidden">
      <img
        src={LEAVES}
        alt=""
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -right-16 w-[220px] opacity-10 select-none"
      />
      <div className="container relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[var(--color-cream)]/15">
          <div className="md:col-span-5">
            <div className="font-display italic text-3xl text-[var(--color-cream)] mb-3">
              iB
            </div>
            <div className="font-display text-2xl text-[var(--color-cream)]">
              Prof. Dr. İlknur Bostancı
            </div>
            <div className="text-sm text-[var(--color-cream)]/60 mt-2 max-w-md leading-relaxed">
              Çocuk Sağlığı ve Hastalıkları · Çocuk İmmünolojisi ve Alerjisi · Çocuk Göğüs Hastalıkları
            </div>
          </div>
          <div className="md:col-span-3">
            <div className="label-eyebrow text-[var(--color-cream)]/55 mb-3">
              Adres
            </div>
            <p className="text-sm leading-relaxed">
              Mustafa Kemal Mah. 2139. Cad.<br />
              Deniz Life Plaza No:15 D:11<br />
              06530 Çankaya / Ankara
            </p>
          </div>
          <div className="md:col-span-2">
            <div className="label-eyebrow text-[var(--color-cream)]/55 mb-3">
              İletişim
            </div>
            <ul className="text-sm space-y-2">
              <li>
                <a href="tel:+905302454226" className="link-underline">
                  +90 530 245 42 26
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/905302454226"
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/cocukalerjigogus/"
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline"
                >
                  Instagram
                </a>
              </li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <div className="label-eyebrow text-[var(--color-cream)]/55 mb-3">
              Bölümler
            </div>
            <ul className="text-sm space-y-2">
              <li><a className="link-underline" href="#hakkinda">Hakkında</a></li>
              <li><a className="link-underline" href="#hizmetler">Hizmetler</a></li>
              <li><a className="link-underline" href="#sureci">Süreç</a></li>
              <li><a className="link-underline" href="#sss">SSS</a></li>
              <li><a className="link-underline" href="#iletisim">İletişim</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-[var(--color-cream)]/50">
          <div>
            © {new Date().getFullYear()} Prof. Dr. İlknur Bostancı. Tüm hakları saklıdır.
          </div>
          <div className="max-w-xl md:text-right">
            Bu sayfadaki içerikler bilgilendirme amaçlıdır; kesin tanı ve tedavi için muayene gereklidir.
          </div>
        </div>
      </div>
    </footer>
  );
}
