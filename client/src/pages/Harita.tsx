import { useMemo, useState } from "react";
import {
  Loader2,
  MapPin,
  Wind,
  Leaf,
  AlertCircle,
  Stethoscope,
  Mail,
  Phone,
  ExternalLink,
  MessageCircle,
  Calendar,
  Star,
  Instagram,
  Facebook,
  Navigation,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ButtonGroup } from "@/components/ui/button-group";
import { Separator } from "@/components/ui/separator";

import { trpc } from "@/lib/trpc";
import { PollenMap, type DistrictPin } from "@/components/PollenMap";
import {
  AUDIENCE_TABS,
  POLLEN_LAYER_OPTIONS,
  UPI_SCALE,
  formatTrDate,
  recommendationFor,
  upiColor,
  upiLabel,
  type AudienceId,
  type PollenLayerId,
} from "@/data/pollen";
import { DOCTOR } from "@/data/doctor";
import PlantSpotlight from "@/components/PlantSpotlight";
import AirQualityCard from "@/components/AirQualityCard";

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
  const [heatmapVisible, setHeatmapVisible] = useState(false);
  const [audience, setAudience] = useState<AudienceId>("general");

  const { data: districts = [] } = trpc.pollen.districts.useQuery();
  const { data: liveStatus } = trpc.pollen.isLive.useQuery();

  const selectedDistrict = useMemo(
    () => districts.find(d => d.id === selectedDistrictId) ?? districts[0] ?? null,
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

  // Hava kalitesi sorguları
  const centerAir = trpc.air.current.useQuery(
    { lat: ANKARA_CENTER.lat, lng: ANKARA_CENTER.lng },
    { staleTime: 15 * 60 * 1000 },
  );
  const districtAir = trpc.air.current.useQuery(
    selectedDistrict
      ? { lat: selectedDistrict.lat, lng: selectedDistrict.lng }
      : { lat: 0, lng: 0 },
    { enabled: !!selectedDistrict, staleTime: 15 * 60 * 1000 },
  );
  const userAir = trpc.air.current.useQuery(
    userLocation ? { lat: userLocation.lat, lng: userLocation.lng } : { lat: 0, lng: 0 },
    { enabled: !!userLocation, staleTime: 15 * 60 * 1000 },
  );

  // Birleşik "Dışarı Çıkma Skoru" hesabı (0–100; yüksek = iyi)
  const outdoorScore = useMemo(() => {
    const day = centerForecast.data?.daily?.[0];
    const air = centerAir.data;
    if (!day || !air) return null;
    const maxUpi = Math.max(0, ...day.pollenTypes.map(p => p.upi));
    const pollenScore = Math.max(0, 100 - maxUpi * 18); // 0→52
    const aqi = air.indexes.find(i => i.code === "tur_havaizleme")?.aqi
      ?? air.indexes.find(i => i.code === "uaqi")?.aqi
      ?? 50;
    // AQI 0=temiz, 100=kötü kabul ederek lineer
    const airScore = Math.max(0, 100 - Math.min(100, aqi));
    const score = Math.round(pollenScore * 0.55 + airScore * 0.45);
    let label = "İyi";
    let color = "#22c55e";
    let advice = "Dışarıda zaman geçirebilirsiniz; alışkanlık haline getirdiğiniz önlemlere devam edin.";
    if (score < 70) {
      label = "Orta";
      color = "#facc15";
      advice = "Hassas gruplar uzun süreli açık hava aktivitelerini sınırlandırsın; sabah erken/kısa molalarla dışarı çıkılabilir.";
    }
    if (score < 50) {
      label = "Dikkat";
      color = "#f97316";
      advice = "Pencereleri kapalı tutun, dışarı çıkışları kısa süreli yapın; alerjisi/astımı olanlar maske kullanabilir.";
    }
    if (score < 30) {
      label = "Kötü";
      color = "#dc2626";
      advice = "Mümkünse evde kalın; ilaç takibinizi aksatmayın ve belirti artışında hekiminize başvurun.";
    }
    return { score, label, color, advice, maxUpi, aqi };
  }, [centerForecast.data, centerAir.data]);
  const centerDay = centerForecast.data?.daily?.[activeDayIdx];
  const centerUpiByCode = useMemo(() => {
    const map: Record<string, number> = {};
    centerDay?.pollenTypes.forEach(p => (map[p.code] = p.upi));
    return map;
  }, [centerDay]);

  const pins: DistrictPin[] = useMemo(() => {
    return districts.map(d => {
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
      pos => {
        setLocating(false);
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("Konumunuz alındı. Polen verisi getiriliyor…");
      },
      err => {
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
    return Math.max(...selectedDayUser.pollenTypes.map(p => p.upi), 0);
  }, [selectedDayUser]);

  const userRec = userTodayMaxUpi !== null ? recommendationFor(userTodayMaxUpi) : null;

  // Hassas grup index'i (Pollen API healthRecommendations sırası)
  const audienceIdx = useMemo(
    () => Math.max(0, AUDIENCE_TABS.findIndex(t => t.id === audience)),
    [audience],
  );

  // Seçilen gün için: o anki katmanın (TREE/GRASS/WEED) audience'a göre sağlık önerisi
  const audienceRecommendation = useMemo(() => {
    if (!selectedDayDistrict) return null;
    const code = layerToCode[activeLayer];
    const pt = selectedDayDistrict.pollenTypes.find(p => p.code === code);
    if (!pt) return null;
    const rec =
      pt.healthRecommendations[audienceIdx] ??
      pt.healthRecommendations[0] ??
      null;
    return rec
      ? { upi: pt.upi, displayName: pt.displayName, description: pt.description, line: rec }
      : null;
  }, [selectedDayDistrict, activeLayer, audienceIdx]);

  // Tüm bitkilerin tek bir listede toplanmış hali (seçilen gün için)
  const todaysPlants = selectedDayDistrict?.plants ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Site geri dönüş şeridi */}
      <div className="w-full border-b border-border/60 bg-card/40">
        <div className="container flex h-9 items-center justify-between text-xs">
          <a href="/" className="inline-flex items-center gap-1.5 text-foreground/70 hover:text-foreground">
            ← Prof. Dr. İlknur Bostancı ana sayfasına dön
          </a>
          <span className="hidden text-muted-foreground sm:inline">ilknurbostanci.com / harita</span>
        </div>
      </div>
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-serif text-lg">Ankara Polen Haritası</div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Prof. Dr. İlknur Bostancı
              </div>
            </div>
          </a>
          <nav className="hidden items-center gap-7 text-sm md:flex">
            <a href="#harita" className="text-foreground/80 hover:text-foreground">Harita</a>
            <a href="#tahmin" className="text-foreground/80 hover:text-foreground">5 Günlük Tahmin</a>
            <a href="#hekim" className="text-foreground/80 hover:text-foreground">Uzman Hekim</a>
            <a href="#bitkiler" className="text-foreground/80 hover:text-foreground">Bitki Türleri</a>
            <a href="#hava" className="text-foreground/80 hover:text-foreground">Hava Kalitesi</a>
            <a href="#bilgi" className="text-foreground/80 hover:text-foreground">Polen Bilgisi</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-elegant-grain border-b border-border/60">
        <div className="container py-12 md:py-20">
          <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-center">
            <div>
              <Badge variant="outline" className="mb-4 border-primary/30 bg-primary/5 text-primary">
                Google Pollen API ile {liveStatus?.isLive ? "canlı" : "demo"} veri
              </Badge>
              <h1 className="font-serif text-4xl leading-tight md:text-5xl">
                Ankara için Polen Takibi
              </h1>
              <div className="gold-divider my-6 max-w-md" />
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                Ağaç, çimen ve ot polen yoğunluklarını harita üzerinde inceleyin;
                ilçenize ve anlık konumunuza özel <strong>5 günlük</strong> tahmini
                ve uzman hekim önerilerini takip edin.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button onClick={handleLocate} size="lg" disabled={locating}>
                  {locating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MapPin className="mr-2 h-4 w-4" />}
                  Konumumu Kullan
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <a href="#harita">Haritayı Göster</a>
                </Button>
              </div>
            </div>
            <Card className="border-border/70 bg-card/85 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-xl">Bugünün Özeti — Ankara Merkez</CardTitle>
              </CardHeader>
              <CardContent>
                {centerForecast.isLoading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Yükleniyor…
                  </div>
                ) : centerForecast.data?.daily?.[0] ? (
                  <div className="grid grid-cols-3 gap-3">
                    {centerForecast.data.daily[0].pollenTypes.map(p => (
                      <div
                        key={p.code}
                        className="rounded-xl border border-border/60 bg-background/70 p-4 text-center"
                      >
                        <div className="text-xs uppercase tracking-wider text-muted-foreground">
                          {p.displayName}
                        </div>
                        <div
                          className="mx-auto mt-2 flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-white shadow-sm"
                          style={{ backgroundColor: upiColor(p.upi) }}
                        >
                          {p.upi}
                        </div>
                        <div className="mt-2 text-sm font-medium">{upiLabel(p.upi)}</div>
                      </div>
                    ))}
                  </div>
                ) : null}
                <p className="mt-4 text-xs text-muted-foreground">
                  UPI (Evrensel Polen İndeksi) 0–5 arasında değer alır.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Birleşik Dışarı Çıkma Skoru + Hava Kalitesi */}
          <div className="mt-8 grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
            {outdoorScore && (
              <Card className="border-border/70 bg-card/85">
                <CardHeader className="pb-3">
                  <CardTitle className="font-serif text-lg">Bugün Dışarı Çıkma Skoru</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-5">
                    <div
                      className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full text-2xl font-semibold text-white shadow-sm"
                      style={{ backgroundColor: outdoorScore.color }}
                    >
                      {outdoorScore.score}
                    </div>
                    <div className="min-w-0">
                      <div
                        className="inline-block rounded-full px-3 py-1 text-sm font-medium text-white"
                        style={{ backgroundColor: outdoorScore.color }}
                      >
                        {outdoorScore.label}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                        {outdoorScore.advice}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                    <span>Polen (en yüksek UPI): <strong className="text-foreground">{outdoorScore.maxUpi}/5</strong></span>
                    <span>Hava Kalitesi (HKİ/UAQI): <strong className="text-foreground">{outdoorScore.aqi}</strong></span>
                    <span className="opacity-70">Polen %55 + Hava %45 ağırlıklı</span>
                  </div>
                </CardContent>
              </Card>
            )}
            {centerAir.data && (
              <AirQualityCard
                isLive={centerAir.data.isLive}
                indexes={centerAir.data.indexes}
                pollutants={centerAir.data.pollutants}
              />
            )}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section id="harita" className="border-b border-border/60">
        <div className="container py-10 md:py-14">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-serif text-3xl">İnteraktif Polen Haritası</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Polen türü ve günü seçerek Ankara üzerindeki yoğunluk dağılımını
                görüntüleyin. Bir ilçeye tıklayarak ayrıntılı tahmini açabilirsiniz.
              </p>
            </div>
            <ButtonGroup>
              {POLLEN_LAYER_OPTIONS.map(opt => (
                <Button
                  key={opt.id}
                  variant={activeLayer === opt.id ? "default" : "outline"}
                  className={activeLayer === opt.id ? "" : "bg-background"}
                  onClick={() => setActiveLayer(opt.id)}
                >
                  <span className="mr-2">{opt.icon}</span>
                  {opt.label}
                </Button>
              ))}
            </ButtonGroup>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
            <div className="relative rounded-xl border border-border/70 bg-card p-3 shadow-sm">
              <PollenMap
                layer={activeLayer}
                districts={pins}
                selectedDistrictId={selectedDistrictId}
                userLocation={userLocation}
                heatmapVisible={heatmapVisible}
                heatmapOpacity={0.35}
                onDistrictClick={setSelectedDistrictId}
              />
              <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-md bg-background/95 px-3 py-2 text-[11px] text-muted-foreground shadow backdrop-blur">
                <span>
                  Katman: <strong className="text-foreground">{POLLEN_LAYER_OPTIONS.find(o => o.id === activeLayer)?.short}</strong>
                </span>
                <span className="h-3 w-px bg-border" />
                <button
                  type="button"
                  onClick={() => setHeatmapVisible(v => !v)}
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                  aria-pressed={heatmapVisible}
                >
                  {heatmapVisible ? "Isı haritasını gizle" : "Isı haritasını göster"}
                </button>
              </div>
            </div>

            <Card className="border-border/70">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif text-xl">
                    {selectedDistrict?.name ?? "İlçe seçin"}
                  </CardTitle>
                  {!liveStatus?.isLive && (
                    <Badge variant="outline" className="text-[10px]">DEMO</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {districtForecast.isLoading || !districtForecast.data ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Tahmin getiriliyor…
                  </div>
                ) : (
                  <Tabs
                    value={String(activeDayIdx)}
                    onValueChange={v => setActiveDayIdx(Number(v))}
                  >
                    <TabsList className="grid w-full grid-cols-5">
                      {districtForecast.data.daily.map((d, i) => {
                        const f = formatTrDate(d.date);
                        return (
                          <TabsTrigger key={d.date} value={String(i)}>
                            <div className="flex flex-col items-center leading-tight">
                              <span className="text-[10px] uppercase tracking-wider opacity-70">
                                {i === 0 ? "Bugün" : f.dow.slice(0, 3)}
                              </span>
                              <span className="text-xs font-semibold">{f.short}</span>
                            </div>
                          </TabsTrigger>
                        );
                      })}
                    </TabsList>
                    {districtForecast.data.daily.map((d, i) => (
                      <TabsContent key={d.date} value={String(i)} className="mt-4 space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                          {d.pollenTypes.map(p => (
                            <div
                              key={p.code}
                              className="rounded-lg border border-border/60 bg-background/60 p-3 text-center"
                            >
                              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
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
                        {selectedDayDistrict && (
                          <div className="rounded-lg bg-muted/60 p-3 text-sm">
                            <div className="mb-1 flex items-center gap-2 text-foreground/80">
                              <Wind className="h-4 w-4 text-primary" />
                              <strong>Genel değerlendirme</strong>
                            </div>
                            {selectedDayDistrict.pollenTypes.find(p => p.description)?.description ||
                              "Bu gün için detaylı açıklama bulunmuyor."}
                          </div>
                        )}

                        {/* Hassas grup seçici + öneri */}
                        <div className="rounded-lg border border-border/60 bg-background/70 p-3">
                          <div className="mb-2 flex items-center justify-between gap-2 flex-wrap">
                            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Hassas Grup Önerisi
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                              {POLLEN_LAYER_OPTIONS.find(o => o.id === activeLayer)?.label} polen için
                            </span>
                          </div>
                          <Tabs value={audience} onValueChange={v => setAudience(v as AudienceId)}>
                            <TabsList className="grid w-full grid-cols-4">
                              {AUDIENCE_TABS.map(t => (
                                <TabsTrigger key={t.id} value={t.id} className="text-[11px] sm:text-xs">
                                  <span className="mr-1">{t.icon}</span>
                                  <span className="hidden sm:inline">{t.short}</span>
                                </TabsTrigger>
                              ))}
                            </TabsList>
                          </Tabs>
                          <div className="mt-3 text-sm leading-relaxed">
                            {audienceRecommendation?.line ? (
                              <div className="flex gap-2">
                                <Stethoscope className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                                <span>{audienceRecommendation.line}</span>
                              </div>
                            ) : (
                              <div className="text-muted-foreground">
                                Bu hassas grup için özel bir öneri bulunmuyor.
                              </div>
                            )}
                          </div>
                          <div className="mt-2 text-[11px] text-muted-foreground">
                            {AUDIENCE_TABS.find(t => t.id === audience)?.description}
                          </div>
                        </div>

                        {/* İlçeye özel hava kalitesi */}
                        {i === 0 && districtAir.data && (
                          <AirQualityCard
                            isLive={districtAir.data.isLive}
                            indexes={districtAir.data.indexes}
                            pollutants={districtAir.data.pollutants}
                            compact
                          />
                        )}
                      </TabsContent>
                    ))}
                  </Tabs>
                )}
              </CardContent>
            </Card>
          </div>

          {/* UPI legend */}
          <div id="upi-lejant" className="mt-6 rounded-xl border border-border/60 bg-card p-4">
            <div className="mb-3 text-sm font-semibold">Evrensel Polen İndeksi (UPI)</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
              {UPI_SCALE.map(s => (
                <div key={s.value} className="flex items-center gap-2 rounded-md border border-border/50 bg-background/60 px-3 py-2">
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
            <p className="mt-3 text-xs text-muted-foreground">
              Renkler ve değerler Google Pollen API'nin Evrensel Polen İndeksi (UPI) standardını temel alır.
            </p>
          </div>
        </div>
      </section>

      {/* Plant Spotlight (15 bitki türü) */}
      <PlantSpotlight
        plants={todaysPlants}
        title={`${selectedDistrict?.name ?? "Ankara"} İçin Bitki Türü Detayı`}
        description={`${formatTrDate(selectedDayDistrict?.date ?? new Date().toISOString().slice(0,10)).long} için Google'ın Ankara bölgesinde takip ettiği bitki türlerinin polen yoğunluğu, mevsim durumu ve çapraz reaksiyon bilgileri. Detay için bir bitkiye dokunun.`}
      />

      {/* User Location Forecast */}
      {userLocation && (
        <section id="tahmin" className="border-b border-border/60 bg-secondary/40">
          <div className="container py-10 md:py-14">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl">Konumunuza özel tahmin</h2>
                <p className="text-xs text-muted-foreground">
                  Enlem {userLocation.lat.toFixed(3)}, Boylam {userLocation.lng.toFixed(3)}
                </p>
              </div>
            </div>

            {userForecast.isLoading || !selectedDayUser ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Veriler getiriliyor…
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
                <Card className="border-border/70">
                  <CardHeader className="pb-3">
                    <CardTitle className="font-serif text-xl">
                      {formatTrDate(selectedDayUser.date).long}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-3 gap-3">
                    {selectedDayUser.pollenTypes.map(p => (
                      <div
                        key={p.code}
                        className="rounded-xl border border-border/60 bg-background p-4 text-center"
                      >
                        <div className="text-xs uppercase tracking-wider text-muted-foreground">
                          {p.displayName}
                        </div>
                        <div
                          className="mx-auto mt-2 flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-white"
                          style={{ backgroundColor: upiColor(p.upi) }}
                        >
                          {p.upi}
                        </div>
                        <div className="mt-1 text-sm font-medium">{upiLabel(p.upi)}</div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                {userAir.data && (
                  <AirQualityCard
                    isLive={userAir.data.isLive}
                    indexes={userAir.data.indexes}
                    pollutants={userAir.data.pollutants}
                  />
                )}
                {userRec && (
                  <Card
                    className={
                      userRec.tone === "warn"
                        ? "border-destructive/40 bg-destructive/5"
                        : userRec.tone === "caution"
                          ? "border-amber-300/60 bg-amber-50/60"
                          : "border-emerald-300/40 bg-emerald-50/40"
                    }
                  >
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 font-serif text-xl">
                        <Stethoscope className="h-5 w-5 text-primary" />
                        Kişiselleştirilmiş Öneriler
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm leading-relaxed">
                        {userRec.lines.map((l, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="mt-2 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                            <span>{l}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Hava Kalitesi Sağlık Önerileri */}
      {centerAir.data?.recommendations && (
        <section id="hava" className="border-b border-border/60">
          <div className="container py-12 md:py-16">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Wind className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl md:text-3xl">Hava Kalitesi İçin Kişiselleştirilmiş Öneriler</h2>
                <p className="text-sm text-muted-foreground">
                  Ankara merkezi için güncel hava kalitesine göre Google’dan alınan Türkçe öneriler.
                </p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {([
                { icon: "👥", title: "Genel halk", text: centerAir.data.recommendations.generalPopulation },
                { icon: "👶", title: "Çocuklar", text: centerAir.data.recommendations.children },
                { icon: "👵", title: "Yaşlılar", text: centerAir.data.recommendations.elderly },
                { icon: "🤰", title: "Hamileler", text: centerAir.data.recommendations.pregnantWomen },
                { icon: "🔬", title: "Akciğer/Astım hastaları", text: centerAir.data.recommendations.lungDiseasePopulation },
                { icon: "❤️", title: "Kalp hastaları", text: centerAir.data.recommendations.heartDiseasePopulation },
                { icon: "🏃", title: "Sporcular", text: centerAir.data.recommendations.athletes },
              ] as const).filter(r => r.text).map(r => (
                <Card key={r.title} className="border-border/60 bg-card">
                  <CardContent className="pt-5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <span className="text-base">{r.icon}</span>
                      {r.title}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/85">{r.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Doctor Section */}
      <section id="hekim" className="border-b border-border/60">
        <div className="container py-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-[0.95fr_1.05fr] md:items-start">
            <div>
              <Badge variant="outline" className="mb-3 border-primary/30 bg-primary/5 text-primary">
                Uzman Hekim
              </Badge>
              <h2 className="font-serif text-3xl md:text-4xl">{DOCTOR.fullName}</h2>
              <p className="mt-2 text-sm uppercase tracking-[0.18em] text-muted-foreground">
                {DOCTOR.shortTitle}
              </p>
              <div className="gold-divider my-5 max-w-xs" />
              <p className="text-base leading-relaxed text-foreground/85">
                {DOCTOR.bio}
              </p>
              <Card className="mt-6 border-primary/20 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="mb-2 flex items-center gap-2 text-primary">
                    <Stethoscope className="h-4 w-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Hekim Notu</span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/85">{DOCTOR.message}</p>
                </CardContent>
              </Card>
            </div>
            <Card className="border-border/70">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Uzmanlık Alanları</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  {DOCTOR.expertise.map((e, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="mt-1 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{e}</span>
                    </li>
                  ))}
                </ul>
                <Separator className="my-5" />
                <div className="space-y-3">
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                    <div className="leading-relaxed">
                      <div className="font-medium text-foreground">{DOCTOR.contact.addressLine1}</div>
                      <div className="text-muted-foreground">
                        {DOCTOR.contact.addressLine2} · {DOCTOR.contact.addressLine3}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      asChild
                      size="sm"
                      className="bg-[#25D366] text-white hover:bg-[#1ebe5d]"
                    >
                      <a
                        href={`https://wa.me/${DOCTOR.contact.phoneIntl.replace('+', '')}?text=${encodeURIComponent(DOCTOR.contact.whatsappMessage)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="mr-2 h-4 w-4" />
                        WhatsApp ile yaz
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="bg-background">
                      <a href={`tel:${DOCTOR.contact.phoneIntl}`}>
                        <Phone className="mr-2 h-4 w-4" />
                        {DOCTOR.contact.phoneDisplay}
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="bg-background">
                      <a
                        href={DOCTOR.contact.appointmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        Online Randevu
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="bg-background">
                      <a
                        href={DOCTOR.contact.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Navigation className="mr-2 h-4 w-4" />
                        Yol Tarifi
                      </a>
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {DOCTOR.contact.googleRating.score} · Google ({DOCTOR.contact.googleRating.count} yorum)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {DOCTOR.contact.doktorTakvimiRating.score} · Doktortakvimi ({DOCTOR.contact.doktorTakvimiRating.count} yorum)
                    </span>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <a
                      href={DOCTOR.contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Instagram className="h-4 w-4" /> @cocukalerjigogus
                    </a>
                    <a
                      href={DOCTOR.contact.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <Facebook className="h-4 w-4" /> Facebook
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section id="bilgi" className="border-b border-border/60 bg-secondary/40">
        <div className="container py-12 md:py-16">
          <h2 className="font-serif text-3xl">Polen Alerjisi Hakkında</h2>
          <div className="gold-divider my-5 max-w-xs" />
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="border-border/60 bg-card">
              <CardHeader><CardTitle className="font-serif text-lg">Ağaç Polenleri</CardTitle></CardHeader>
              <CardContent className="text-sm leading-relaxed text-foreground/80">
                Ankara'da huş, kızılağaç, meşe ve zeytin gibi ağaç polenleri ilkbahar
                aylarında pik yapar; özellikle Mart–Mayıs döneminde yoğunlaşır.
              </CardContent>
            </Card>
            <Card className="border-border/60 bg-card">
              <CardHeader><CardTitle className="font-serif text-lg">Çimen Polenleri</CardTitle></CardHeader>
              <CardContent className="text-sm leading-relaxed text-foreground/80">
                Çimen polenleri Mayıs sonundan Temmuz başına kadar etkili olur;
                kuru ve rüzgârlı günlerde havadaki konsantrasyon belirgin biçimde artar.
              </CardContent>
            </Card>
            <Card className="border-border/60 bg-card">
              <CardHeader><CardTitle className="font-serif text-lg">Ot Polenleri</CardTitle></CardHeader>
              <CardContent className="text-sm leading-relaxed text-foreground/80">
                Pelin otu ve kanaryaotu gibi yabani ot polenleri yaz sonu ile sonbahar
                başında etkilidir; bu dönemde alerjik rinit şikâyetleri sıklaşır.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="border-b border-border/60 bg-amber-50/60">
        <div className="container py-6">
          <div className="flex gap-3 text-sm leading-relaxed text-amber-900">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
            <p>
              <strong>Yasal Uyarı:</strong> Bu veriler yalnızca bilgilendirme amaçlıdır;
              hekim önerisinin yerine geçmez. Şikâyetlerinizin sürmesi durumunda lütfen
              uzman hekiminize başvurunuz.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground">
        <div className="container py-10">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 font-serif text-lg">
                <Leaf className="h-5 w-5" /> Ankara Polen Haritası
              </div>
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
                Veriler Google Pollen API ile sağlanır ve günde birkaç kez güncellenir.
              </p>
            </div>
            <div>
              <div className="font-serif text-lg">{DOCTOR.fullName}</div>
              <p className="mt-2 text-sm text-primary-foreground/80">{DOCTOR.shortTitle}</p>
            </div>
            <div className="text-sm text-primary-foreground/85">
              <div className="font-serif text-lg text-primary-foreground">İletişim</div>
              <a
                href={DOCTOR.contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-start gap-2 hover:text-primary-foreground"
              >
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span className="leading-snug">{DOCTOR.contact.fullAddress}</span>
              </a>
              <a
                href={`https://wa.me/${DOCTOR.contact.phoneIntl.replace('+', '')}?text=${encodeURIComponent(DOCTOR.contact.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center gap-2 hover:text-primary-foreground"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp ile yaz · {DOCTOR.contact.phoneDisplay}
              </a>
              <a
                href={DOCTOR.contact.appointmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center gap-2 hover:text-primary-foreground"
              >
                <Calendar className="h-4 w-4" /> Online randevu al
              </a>
            </div>
          </div>
          <Separator className="my-6 bg-primary-foreground/20" />
          <div className="flex flex-col items-start justify-between gap-2 text-xs text-primary-foreground/70 md:flex-row md:items-center">
            <span>© {new Date().getFullYear()} {DOCTOR.fullName}. Tüm hakları saklıdır.</span>
            <span>Bilgilendirme amaçlıdır; tıbbi tavsiye yerine geçmez.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
