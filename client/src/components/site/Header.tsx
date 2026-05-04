/**
 * Editorial Botanic Clinic — Header
 * Yapışkan, ince, krem zemin + yosun yeşili tipografi.
 * Sol: Monogram + iki satırlı isim. Orta: kısa nav. Sağ: telefon CTA.
 */
import { useEffect, useState } from "react";
import { Phone, Menu, X, Leaf } from "lucide-react";
import { Link } from "wouter";

const NAV = [
  { href: "#hakkinda", label: "Hakkında", num: "01" },
  { href: "#hizmetler", label: "Hizmetler", num: "02" },
  { href: "#sureci", label: "Muayene Süreci", num: "03" },
  { href: "#sss", label: "Sıkça Sorulanlar", num: "04" },
  { href: "#iletisim", label: "İletişim", num: "05" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-md bg-[oklch(0.951_0.018_84/0.85)] border-b border-[oklch(0.36_0.045_153/0.12)]"
          : "bg-transparent"
      }`}
    >
      <div className="container flex items-center justify-between py-4 md:py-5">
        <a href="#top" className="flex items-center gap-3 group">
          <span
            className="font-display text-2xl md:text-3xl text-[var(--color-moss)] leading-none"
            style={{ fontWeight: 500, fontStyle: "italic" }}
          >
            iB
          </span>
          <span className="hidden sm:flex flex-col leading-tight">
            <span className="label-eyebrow text-[10px]">Prof. Dr.</span>
            <span className="font-display text-base md:text-lg text-[var(--color-ink)]">
              İlknur Bostancı
            </span>
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-8">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="link-underline text-[0.92rem] text-[var(--color-ink)]/80 hover:text-[var(--color-moss)] transition-colors"
            >
              <span className="label-section-num mr-2 text-[0.68rem] opacity-70">
                {n.num}
              </span>
              {n.label}
            </a>
          ))}
          <Link
            href="/harita"
            className="link-underline inline-flex items-center gap-1.5 text-[0.92rem] text-[var(--color-moss)] hover:opacity-80 transition-opacity"
          >
            <Leaf className="w-3.5 h-3.5" strokeWidth={1.5} />
            Polen Haritası
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="tel:+905302454226"
            className="hidden md:inline-flex items-center gap-2 text-sm text-[var(--color-ink)] hover:text-[var(--color-moss)] transition-colors"
          >
            <Phone className="w-4 h-4" strokeWidth={1.5} />
            <span className="font-mono tracking-tight">+90 530 245 42 26</span>
          </a>
          <a href="#iletisim" className="btn-primary hidden md:inline-flex !py-2 !px-4 text-sm">
            Randevu
          </a>
          <button
            className="lg:hidden p-2 -mr-2 text-[var(--color-ink)]"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menü"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[oklch(0.36_0.045_153/0.12)] bg-[oklch(0.951_0.018_84/0.98)] backdrop-blur-md">
          <div className="container py-6 flex flex-col gap-4">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-3 text-[var(--color-ink)] hover:text-[var(--color-moss)]"
              >
                <span className="label-section-num text-xs opacity-70 w-8">
                  {n.num}
                </span>
                <span className="font-display text-2xl">{n.label}</span>
              </a>
            ))}
            <Link
              href="/harita"
              onClick={() => setOpen(false)}
              className="flex items-baseline gap-3 text-[var(--color-moss)]"
            >
              <span className="label-section-num text-xs opacity-70 w-8">06</span>
              <span className="font-display text-2xl">Polen Haritası</span>
            </Link>
            <a href="tel:+905302454226" className="btn-primary w-full justify-center mt-2">
              <Phone className="w-4 h-4" /> +90 530 245 42 26
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
