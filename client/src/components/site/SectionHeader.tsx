/**
 * Editorial Botanic Clinic — Section Header
 * Numaralı, ince çizgili, serif başlık + sade kicker.
 */
type Props = {
  num: string;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "left" | "center";
};

export default function SectionHeader({ num, eyebrow, title, intro, align = "left" }: Props) {
  const alignClass = align === "center" ? "items-center text-center" : "items-start text-left";
  return (
    <div className={`flex flex-col ${alignClass} max-w-3xl ${align === "center" ? "mx-auto" : ""}`}>
      <div className="flex items-center gap-3 mb-6">
        <span className="label-section-num">{num}</span>
        <span className="hairline w-12" />
        <span className="label-eyebrow">{eyebrow}</span>
      </div>
      <h2 className="font-display text-[var(--color-ink)] text-[clamp(1.9rem,4vw,3.2rem)] leading-[1.05]">
        {title}
      </h2>
      {intro && (
        <p className="mt-5 text-[var(--color-ink)]/70 text-base md:text-lg max-w-2xl leading-relaxed">
          {intro}
        </p>
      )}
    </div>
  );
}
