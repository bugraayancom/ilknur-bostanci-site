/**
 * Editorial Botanic Clinic — Process
 * Hasta yolculuğu: 4 adımlık dikey, ince çizgili zaman çizelgesi.
 */
import SectionHeader from "./SectionHeader";

const STEPS = [
  {
    num: "I",
    title: "Randevu",
    text: "Telefon veya mesaj yoluyla size uygun bir muayene saati ayarlanır. Çocuğunuzun şikâyetlerini ve önceki tetkiklerini hazırlamanız değerlendirmeyi kolaylaştırır.",
  },
  {
    num: "II",
    title: "Ayrıntılı Görüşme",
    text: "Şikâyetlerin başlangıcı, beslenme, çevre, aile öyküsü ve mevcut tedaviler ayrıntılı şekilde dinlenir; muayene gerçekleştirilir.",
  },
  {
    num: "III",
    title: "Tanısal Değerlendirme",
    text: "Gerekli görülmesi durumunda deri prick testi, spirometri, yama testi, oral besin yükleme veya laboratuvar tetkikleri planlanır.",
  },
  {
    num: "IV",
    title: "Tedavi ve Uzun Dönem Takip",
    text: "Az ilaçla, çocuğun yaşına ve aileye uygun, sürdürülebilir bir tedavi planı oluşturulur. Kontroller arasında soruları yanıtlamak için iletişim kanalı açık tutulur.",
  },
];

export default function Process() {
  return (
    <section id="sureci" className="relative py-24 md:py-32">
      <div className="container">
        <SectionHeader
          num="03"
          eyebrow="Muayene Süreci"
          title={
            <>
              <span>Telaşsız, açıklayıcı ve</span>{" "}
              <span className="italic text-[var(--color-moss)]" style={{ fontWeight: 400 }}>
                bütüncül bir yol haritası.
              </span>
            </>
          }
          intro="İlk başvurudan uzun dönem takibe kadar, sürecin her aşamasında ne yapacağımızı sizinle birlikte konuşuyoruz."
        />

        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-12">
            <ol className="relative border-l border-[oklch(0.36_0.045_153/0.25)] ml-3 md:ml-6">
              {STEPS.map((s) => (
                <li key={s.num} className="pl-8 md:pl-12 pb-12 last:pb-0 relative">
                  <span className="absolute -left-[14px] top-1 w-7 h-7 rounded-full bg-[var(--color-cream)] border border-[var(--color-moss)] flex items-center justify-center font-display text-sm text-[var(--color-moss)]">
                    {s.num}
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10">
                    <h3 className="md:col-span-4 font-display text-2xl md:text-3xl text-[var(--color-ink)] leading-tight">
                      {s.title}
                    </h3>
                    <p className="md:col-span-8 text-[var(--color-ink)]/75 leading-relaxed text-[1rem]">
                      {s.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
