/**
 * Harita — Ankara Polen Haritası
 * Editorial Botanic Clinic temasıyla tutarlı, ana siteyle aynı header/footer.
 */
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Loader2, MapPin, Wind, Leaf, AlertCircle, Stethoscope, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { trpc } from "@/lib/trpc";
import { PollenMap, type DistrictPin } from "@/components/PollenMap";
import {
  POLLEN_LAYER_OPTIONS,
  UPI_SCALE,
  formatTrDate,
  recommendationFor,
  upiColor,
  upiLabel,
  type PollenLayerId,
} from "@/data/pollen";

import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";

const ANKARA_CENTER = { lat: 39.9334, lng: 32.8597 };

const layerToCode: Record<PollenLayerId, "TREE" | "GRASS" | "WEED"> = {
  TREE_UPI: "TREE",
  GRASS_UPI: "GRASS",
  WEED_UPI: "WEED",
};

export default function Harita() {
  const [activeLayer, setActiveLayer] = useState<PollenLayerId>("TREE_UPI");
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>("cankaya");
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [locating, setLocating] = useState(false);

  const { data: districts = [] } = trpc.pollen.districts.useQuery();
  const { data: liveStatus } = trpc.pollen.isLive.useQuery();

  const selectedDistrict = useMemo(
    () => districts.find((d) => d.id === selectedDistrictId) ?? districts[0] ?? null,
    [districts, selectedDistrictId],
  );

  const districtForecast = trpc.pollen.forecast.useQuery(
    selectedDistrict
      ? { lat: selectedDistrict.lat, lng: selectedDistrict.lng, days: 5 }
      : { lat: 0, lng: 0, days: 5 },
    { enabled: !!selectedDistrict, staleTime: 30 * 60 * 1000 },
  );

  const userForecast = trpc.pollen.forecast.useQuery(
    userLocation
      ? { lat: userLocation.lat, lng: userLocation.lng, days: 5 }
      : { lat: 0, lng: 0, days: 5 },
    { enabled: !!userLocation, staleTime: 30 * 60 * 1000 },
  );

  const centerForecast = trpc.pollen.forecast.useQuery(
    { lat: ANKARA_CENTER.lat, lng: ANKARA_CENTER.lng, days: 5 },
    { staleTime: 30 * 60 * 1000 },
  );

  const centerDay = centerForecast.data?.daily?.[activeDayIdx];
  const centerUpiByCode = useMemo(() => {
    const map: Record<string, number> = {};
    centerDay?.pollenTypes.forEach((p) => (map[p.code] = p.upi));
    return map;
  }, [centerDay]);

  const pins: DistrictPin[] = useMemo(() => {
    return districts.map((d) => {
      const code = layerToCode[activeLayer];
      const upi = centerUpiByCode[code];
      return {
        id: d.id,
        name: d.name,
        lat: d.lat,
        lng: d.lng,
        upi,
        color: upi !== undefined ? upiColor(upi) : "#0f3a3a",
      };
    });
  }, [districts, activeLayer, centerUpiByCode]);

  const handleLocate = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Tarayıcınız konum servisini desteklemiyor.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("Konumunuz alındı. Polen verisi getiriliyor…");
      },
      (err) => {
        setLocating(false);
        toast.error(
          err.code === err.PERMISSION_DENIED
            ? "Konum izni reddedildi."
            : "Konum alınamadı.",
        );
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const selectedDayDistrict = districtForecast.data?.daily?.[activeDayIdx];
  const selectedDayUser = userForecast.data?.daily?.[activeDayIdx];

  const userTodayMaxUpi = useMemo(() => {
    if (!selectedDayUser) return null;
    return Math.max(...selectedDayUser.pollenTypes.map((p) => p.upi), 0);
  }, [selectedDayUser]);

  const userRec = userTodayMaxUpi !== null ? recommendationFor(userTodayMaxUpi) : null;

  return (
    <div className="min-h-screen flex flex-col grain bg-[var(--color-cream)] text-[var(--color-ink)]">
      <Header />

      {/* Spacer for fixed header */}
      <div className="h-20" />

      {/* Hero */}
      <section className="relative border-b border-[oklch(0.36_0.045_153/0.15)]">
        <div className="container py-10 md:py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-moss)]/80 hover:text-[var(--color-moss)] mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Ana sayfaya dön
          </Link>

          <div className="grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:items-center">
            <div>
              <span className="label-eyebrow inline-flex items-center gap-2 mb-4">
                <Leaf className="w-3.5 h-3.5" />{" "}
                {liveStatus?.isLive ? "Canlı veri — Google Pollen API" : "Demo veri"}
              </span>
              <h1 className="font-display text-4xl md:text-6xl leading-[1.05] text-[var(--color-ink)]">
                Ankara{" "}
                <em className="text-[var(--color-moss)]">polen haritası</em>
              </h1>
              <div className="my-6 max-w-md h-px bg-gradient-to-r from-[var(--color-moss)]/40 via-[var(--color-moss)]/15 to-transparent" />
              <p className="max-w-xl text-base md:text-lg leading-relaxed text-[var(--color-ink)]/75">
                Ağaç, çimen ve ot polen yoğunluğunu Ankara haritası üzerinde
                inceleyin; ilçenize ve anlık konumunuza özel{" "}
                <strong className="text-[var(--color-ink)]">5 günlük tahmini</strong>{" "}
                ve hekim önerilerini görüntüleyin.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  onClick={handleLocate}
                  disabled={locating}
                  className="btn-primary inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {locating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                  Konumumu kullan
                </button>
                <a
                  href="#harita"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[var(--color-moss)]/30 text-sm text-[var(--color-moss)] hover:bg-[var(--color-moss)]/5 transition-colors"
                >
                  Haritayı gör
                </a>
              </div>
            </div>

            {/* Today's summary card */}
            <div className="rounded-2xl border border-[oklch(0.36_0.045_153/0.18)] bg-white/70 backdrop-blur-sm shadow-sm p-6 md:p-7">
              <div className="flex items-baseline justify-between mb-5">
                <h3 className="font-display text-xl text-[var(--color-ink)]">
                  Bugünün özeti
                </h3>
                <span className="label-eyebrow text-[10px] opacity-70">
                  Ankara merkez
                </span>
              </div>
              {centerForecast.isLoading ? (
                <div className="flex items-center gap-2 text-[var(--color-ink)]/60">
                  <Loader2 className="w-4 h-4 animate-spin" /> Yükleniyor…
                </div>
              ) : centerForecast.data?.daily?.[0] ? (
                <div className="grid grid-cols-3 gap-3">
                  {centerForecast.data.daily[0].pollenTypes.map((p) => (
                    <div
                      key={p.code}
                      className="rounded-xl border border-[oklch(0.36_0.045_153/0.12)] bg-[var(--color-cream)] p-4 text-center"
                    >
                      <div className="label-eyebrow text-[10px] opacity-70">
                        {p.displayName}
                      </div>
                      <div
                        className="mx-auto mt-2 flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-white shadow-sm"
                        style={{ backgroundColor: upiColor(p.upi) }}
                      >
                        {p.upi}
                      </div>
                      <div className="mt-2 text-sm font-medium">
                        {upiLabel(p.upi)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
              <p className="mt-4 text-xs text-[var(--color-ink)]/55">
                UPI (Evrensel Polen İndeksi) 0–5 arasında değer alır.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section
        id="harita"
        className="border-b border-[oklch(0.36_0.045_153/0.15)] bg-[var(--color-cream)]"
      >
        <div className="container py-12 md:py-16">
          <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="label-eyebrow text-[10px]">02 — İnteraktif</span>
              <h2 className="font-display text-3xl md:text-4xl mt-2">
                Polen{" "}
                <em className="text-[var(--color-moss)]">haritası</em>
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink)]/70">
                Polen türü ve günü seçerek Ankara üzerindeki yoğunluk dağılımını
                görüntüleyin. Bir ilçeye tıklayarak ayrıntılı 5 günlük tahmini
                açabilirsiniz.
              </p>
            </div>
            <div className="inline-flex rounded-full border border-[var(--color-moss)]/25 bg-white/60 p-1 shadow-sm">
              {POLLEN_LAYER_OPTIONS.map((opt) => {
                const active = activeLayer === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setActiveLayer(opt.id)}
                    className={`px-4 py-2 text-sm rounded-full transition-colors ${
                      active
                        ? "bg-[var(--color-moss)] text-white"
                        : "text-[var(--color-ink)]/70 hover:text-[var(--color-moss)]"
                    }`}
                  >
                    <span className="mr-1.5">{opt.icon}</span>
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
            <div className="relative rounded-2xl border border-[oklch(0.36_0.045_153/0.18)] bg-white p-3 shadow-sm">
              <PollenMap
                layer={activeLayer}
                districts={pins}
                selectedDistrictId={selectedDistrictId}
                userLocation={userLocation}
                onDistrictClick={setSelectedDistrictId}
              />
              <div className="absolute bottom-5 left-5 rounded-md bg-white/85 backdrop-blur-sm px-3 py-1.5 text-xs shadow-sm">
                Katman:{" "}
                <strong className="text-[var(--color-moss)]">
                  {POLLEN_LAYER_OPTIONS.find((o) => o.id === activeLayer)?.short}
                </strong>
              </div>
            </div>

            {/* Selected district forecast */}
            <div className="rounded-2xl border border-[oklch(0.36_0.045_153/0.18)] bg-white p-5 md:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-xl">
                  {selectedDistrict?.name ?? "İlçe seçin"}
                </h3>
                {liveStatus && !liveStatus.isLive && (
                  <span className="text-[10px] uppercase tracking-[0.18em] px-2 py-1 rounded-full border border-amber-400/50 bg-amber-50 text-amber-700">
                    DEMO
                  </span>
                )}
              </div>

              {districtForecast.isLoading || !districtForecast.data ? (
                <div className="flex items-center gap-2 text-[var(--color-ink)]/60">
                  <Loader2 className="w-4 h-4 animate-spin" /> Tahmin getiriliyor…
                </div>
              ) : (
                <>
                  {/* Day selector */}
                  <div className="grid grid-cols-5 gap-1 rounded-xl bg-[var(--color-cream)] p-1 border border-[oklch(0.36_0.045_153/0.1)]">
                    {districtForecast.data.daily.map((d, i) => {
                      const f = formatTrDate(d.date);
                      const active = activeDayIdx === i;
                      return (
                        <button
                          key={d.date}
                          onClick={() => setActiveDayIdx(i)}
                          className={`flex flex-col items-center py-2 rounded-lg text-xs transition-colors ${
                            active
                              ? "bg-[var(--color-moss)] text-white shadow-sm"
                              : "text-[var(--color-ink)]/70 hover:bg-white"
                          }`}
                        >
                          <span className="text-[10px] uppercase tracking-wider opacity-80">
                            {i === 0 ? "Bugün" : f.dow.slice(0, 3)}
                          </span>
                          <span className="font-semibold">{f.short}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedDayDistrict && (
                    <>
                      <div className="grid grid-cols-3 gap-2 mt-4">
                        {selectedDayDistrict.pollenTypes.map((p) => (
                          <div
                            key={p.code}
                            className="rounded-lg border border-[oklch(0.36_0.045_153/0.1)] bg-[var(--color-cream)] p-3 text-center"
                          >
                            <div className="label-eyebrow text-[10px] opacity-70">
                              {p.displayName}
                            </div>
                            <div
                              className="mx-auto mt-2 flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white"
                              style={{ backgroundColor: upiColor(p.upi) }}
                            >
                              {p.upi}
                            </div>
                            <div className="mt-1 text-xs">{upiLabel(p.upi)}</div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 rounded-lg bg-[var(--color-moss)]/5 border border-[var(--color-moss)]/15 p-3 text-sm leading-relaxed">
                        <div className="mb-1 flex items-center gap-2 text-[var(--color-moss)]">
                          <Wind className="w-4 h-4" />
                          <strong>Genel değerlendirme</strong>
                        </div>
                        <span className="text-[var(--color-ink)]/80">
                          {selectedDayDistrict.pollenTypes.find((p) => p.description)
                            ?.description ||
                            "Bu gün için detaylı açıklama bulunmuyor."}
                        </span>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* UPI legend */}
          <div className="mt-7 rounded-2xl border border-[oklch(0.36_0.045_153/0.15)] bg-white p-5 shadow-sm">
            <div className="mb-3 text-sm font-semibold">
              Evrensel Polen İndeksi (UPI)
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
              {UPI_SCALE.map((s) => (
                <div
                  key={s.value}
                  className="flex items-center gap-2 rounded-md border border-[oklch(0.36_0.045_153/0.1)] bg-[var(--color-cream)] px-3 py-2"
                >
                  <div
                    className="h-6 w-6 flex-shrink-0 rounded-full text-center text-xs font-semibold leading-6 text-white"
                    style={{ backgroundColor: s.color }}
                  >
                    {s.value}
                  </div>
                  <div className="text-sm">{s.label}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[var(--color-ink)]/60">
              Renkler ve değerler Google Pollen API'nin Evrensel Polen İndeksi
              (UPI) standardını temel alır.
            </p>
          </div>
        </div>
      </section>

      {/* User Location Forecast */}
      {userLocation && (
        <section
          id="tahmin"
          className="border-b border-[oklch(0.36_0.045_153/0.15)] bg-[var(--color-moss)]/[0.04]"
        >
          <div className="container py-12 md:py-16">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-moss)] text-white">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl md:text-3xl">
                  Konumunuza özel tahmin
                </h2>
                <p className="text-xs text-[var(--color-ink)]/60 font-mono">
                  Enlem {userLocation.lat.toFixed(3)}, Boylam{" "}
                  {userLocation.lng.toFixed(3)}
                </p>
              </div>
            </div>

            {userForecast.isLoading || !selectedDayUser ? (
              <div className="flex items-center gap-2 text-[var(--color-ink)]/60">
                <Loader2 className="w-4 h-4 animate-spin" /> Veriler getiriliyor…
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-[1.05fr_1fr]">
                <div className="rounded-2xl border border-[oklch(0.36_0.045_153/0.18)] bg-white p-5 md:p-6 shadow-sm">
                  <h3 className="font-display text-xl mb-4">
                    {formatTrDate(selectedDayUser.date).long}
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {selectedDayUser.pollenTypes.map((p) => (
                      <div
                        key={p.code}
                        className="rounded-xl border border-[oklch(0.36_0.045_153/0.12)] bg-[var(--color-cream)] p-4 text-center"
                      >
                        <div className="label-eyebrow text-[10px] opacity-70">
                          {p.displayName}
                        </div>
                        <div
                          className="mx-auto mt-2 flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-white"
                          style={{ backgroundColor: upiColor(p.upi) }}
                        >
                          {p.upi}
                        </div>
                        <div className="mt-1 text-sm font-medium">
                          {upiLabel(p.upi)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {userRec && (
                  <div
                    className={`rounded-2xl p-5 md:p-6 shadow-sm border ${
                      userRec.tone === "warn"
                        ? "border-red-300/50 bg-red-50/70"
                        : userRec.tone === "caution"
                          ? "border-amber-300/60 bg-amber-50/70"
                          : "border-emerald-300/50 bg-emerald-50/60"
                    }`}
                  >
                    <h3 className="flex items-center gap-2 font-display text-xl mb-3">
                      <Stethoscope className="w-5 h-5 text-[var(--color-moss)]" />
                      Kişiselleştirilmiş öneriler
                    </h3>
                    <ul className="space-y-2 text-sm leading-relaxed text-[var(--color-ink)]/80">
                      {userRec.lines.map((l, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="mt-2 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--color-moss)]" />
                          <span>{l}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Doctor note */}
      <section className="border-b border-[oklch(0.36_0.045_153/0.15)] bg-[var(--color-cream)]">
        <div className="container py-12 md:py-16 grid gap-8 md:grid-cols-[0.95fr_1.05fr] md:items-start">
          <div>
            <span className="label-eyebrow text-[10px]">04 — Hekim notu</span>
            <h2 className="font-display text-3xl md:text-4xl mt-2">
              Polen alerjisi <em className="text-[var(--color-moss)]">hakkında</em>
            </h2>
            <div className="my-5 max-w-xs h-px bg-gradient-to-r from-[var(--color-moss)]/40 to-transparent" />
            <p className="text-[var(--color-ink)]/80 leading-relaxed">
              Ankara'da huş, kızılağaç, meşe ve zeytin gibi ağaç polenleri
              ilkbahar aylarında pik yapar; çimen polenleri Mayıs sonundan
              Temmuz başına kadar etkili olur. Pelin otu ve kanaryaotu gibi
              yabani ot polenleri ise yaz sonu ile sonbahar başında öne
              çıkar.
            </p>
            <p className="mt-4 text-[var(--color-ink)]/80 leading-relaxed">
              Çocuğunuzda bahar aylarında tekrarlayan hapşırma, burun akıntısı,
              göz kaşıntısı ve hırıltı gözlemliyorsanız polen yoğunluğunu
              günlük takip etmek belirtileri belirgin biçimde hafifletebilir.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--color-moss)]/20 bg-white p-6 md:p-7 shadow-sm">
            <div className="flex items-center gap-2 text-[var(--color-moss)] mb-3">
              <Stethoscope className="w-4 h-4" />
              <span className="label-eyebrow text-[10px]">Pratik öneriler</span>
            </div>
            <ul className="space-y-3 text-sm leading-relaxed text-[var(--color-ink)]/85">
              <li className="flex gap-3">
                <span className="mt-1 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-moss)]/12 text-[11px] font-semibold text-[var(--color-moss)]">
                  1
                </span>
                <span>
                  Yüksek polen günlerinde özellikle sabah saatlerinde dışarıda
                  uzun süre kalmaktan kaçının.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-moss)]/12 text-[11px] font-semibold text-[var(--color-moss)]">
                  2
                </span>
                <span>
                  Pencerelerinizi kapalı tutun; havalandırmayı öğleden sonra
                  yapın.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-moss)]/12 text-[11px] font-semibold text-[var(--color-moss)]">
                  3
                </span>
                <span>
                  Eve döndüğünüzde yüzünüzü yıkayın ve dış kıyafetlerinizi
                  değiştirin.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--color-moss)]/12 text-[11px] font-semibold text-[var(--color-moss)]">
                  4
                </span>
                <span>
                  Reçeteli ilaçlarınızı düzenli kullanın; belirtiler
                  ağırlaşırsa polikliniğimizden randevu alın.
                </span>
              </li>
            </ul>
            <div className="mt-6 pt-5 border-t border-[oklch(0.36_0.045_153/0.12)] flex items-center justify-between gap-3">
              <span className="text-sm text-[var(--color-ink)]/70">
                Polen alerjisi şüphesi mi?
              </span>
              <Link href="/#iletisim" className="btn-primary !py-2 !px-4 text-sm">
                Randevu al
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="bg-amber-50/70 border-b border-amber-200/40">
        <div className="container py-5">
          <div className="flex gap-3 text-sm leading-relaxed text-amber-900">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
            <p>
              <strong>Yasal uyarı:</strong> Bu veriler yalnızca bilgilendirme
              amaçlıdır; hekim önerisinin yerine geçmez. Şikâyetlerinizin
              sürmesi durumunda lütfen uzman hekiminize başvurunuz.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
