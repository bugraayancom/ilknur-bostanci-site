import { z } from "zod";
import { ENV } from "./_core/env";
import { publicProcedure, router } from "./_core/trpc";

/* -------------------------------------------------------------- */
/*  Tipler                                                         */
/* -------------------------------------------------------------- */
export type AqIndex = {
  code: string;
  displayName: string;
  aqi: number;
  category: string;
  color: string; // hex
  dominantPollutant?: string;
};

export type Pollutant = {
  code: string;
  displayName: string;
  fullName: string;
  concentration: number;
  units: string;
  sources?: string;
  effects?: string;
};

export type HealthRec = {
  generalPopulation: string;
  elderly: string;
  lungDiseasePopulation: string;
  heartDiseasePopulation: string;
  athletes: string;
  pregnantWomen: string;
  children: string;
};

export type CurrentAir = {
  isLive: boolean;
  dateTime: string;
  indexes: AqIndex[];
  pollutants: Pollutant[];
  recommendations?: HealthRec;
};

/* -------------------------------------------------------------- */
/*  Yardımcılar                                                     */
/* -------------------------------------------------------------- */
function colorToHex(c?: { red?: number; green?: number; blue?: number }) {
  if (!c) return "#cccccc";
  const toByte = (n?: number) =>
    Math.max(0, Math.min(255, Math.round((n ?? 0) * 255)));
  const r = toByte(c.red).toString(16).padStart(2, "0");
  const g = toByte(c.green).toString(16).padStart(2, "0");
  const b = toByte(c.blue).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
}

function unitsToTr(u: string): string {
  switch (u) {
    case "MICROGRAMS_PER_CUBIC_METER":
      return "µg/m³";
    case "PARTS_PER_BILLION":
      return "ppb";
    case "PARTS_PER_MILLION":
      return "ppm";
    case "MILLIGRAMS_PER_CUBIC_METER":
      return "mg/m³";
    default:
      return u;
  }
}

function generateMockAir(): CurrentAir {
  return {
    isLive: false,
    dateTime: new Date().toISOString(),
    indexes: [
      {
        code: "uaqi",
        displayName: "Universal AQI",
        aqi: 60,
        category: "Hava kalitesi orta",
        color: "#a3e635",
        dominantPollutant: "pm25",
      },
      {
        code: "tur_havaizleme",
        displayName: "HKİ (TR)",
        aqi: 45,
        category: "Orta",
        color: "#facc15",
        dominantPollutant: "pm25",
      },
    ],
    pollutants: [
      { code: "pm25", displayName: "PM2.5", fullName: "İnce partikül madde", concentration: 12, units: "µg/m³" },
      { code: "pm10", displayName: "PM10", fullName: "Solunabilir partikül", concentration: 25, units: "µg/m³" },
      { code: "o3", displayName: "O3", fullName: "Ozon", concentration: 40, units: "ppb" },
      { code: "no2", displayName: "NO2", fullName: "Azotdioksit", concentration: 11, units: "ppb" },
      { code: "so2", displayName: "SO2", fullName: "Kükürtdioksit", concentration: 4, units: "ppb" },
      { code: "co", displayName: "CO", fullName: "Karbonmonoksit", concentration: 150, units: "ppb" },
    ],
  };
}

/* -------------------------------------------------------------- */
/*  Cache                                                           */
/* -------------------------------------------------------------- */
type CacheEntry = { value: CurrentAir; expiresAt: number };
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 dk

async function fetchLiveAir(lat: number, lng: number): Promise<CurrentAir> {
  const key = ENV.googlePollenApiKey;
  if (!key) return generateMockAir();

  const body = {
    location: { latitude: lat, longitude: lng },
    extraComputations: [
      "HEALTH_RECOMMENDATIONS",
      "DOMINANT_POLLUTANT_CONCENTRATION",
      "POLLUTANT_CONCENTRATION",
      "LOCAL_AQI",
      "POLLUTANT_ADDITIONAL_INFO",
    ],
    languageCode: "tr",
    universalAqi: true,
  };

  try {
    const resp = await fetch(
      `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    if (!resp.ok) {
      console.error("[AirQuality] API error", resp.status, await resp.text().catch(() => ""));
      return generateMockAir();
    }
    const data: any = await resp.json();

    const indexes: AqIndex[] = (data.indexes ?? []).map((i: any) => ({
      code: i.code,
      displayName: i.displayName,
      aqi: i.aqi ?? 0,
      category: i.category ?? "",
      color: colorToHex(i.color),
      dominantPollutant: i.dominantPollutant,
    }));

    const pollutants: Pollutant[] = (data.pollutants ?? []).map((p: any) => ({
      code: p.code,
      displayName: p.displayName,
      fullName: p.fullName,
      concentration: p.concentration?.value ?? 0,
      units: unitsToTr(p.concentration?.units ?? ""),
      sources: p.additionalInfo?.sources,
      effects: p.additionalInfo?.effects,
    }));

    const rec = data.healthRecommendations;
    const recommendations: HealthRec | undefined = rec
      ? {
          generalPopulation: rec.generalPopulation ?? "",
          elderly: rec.elderly ?? "",
          lungDiseasePopulation: rec.lungDiseasePopulation ?? "",
          heartDiseasePopulation: rec.heartDiseasePopulation ?? "",
          athletes: rec.athletes ?? "",
          pregnantWomen: rec.pregnantWomen ?? "",
          children: rec.children ?? "",
        }
      : undefined;

    return {
      isLive: true,
      dateTime: data.dateTime ?? new Date().toISOString(),
      indexes,
      pollutants,
      recommendations,
    };
  } catch (err) {
    console.error("[AirQuality] fetch failed", err);
    return generateMockAir();
  }
}

async function getAir(lat: number, lng: number): Promise<CurrentAir> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) return hit.value;
  const value = await fetchLiveAir(lat, lng);
  if (value.isLive) cache.set(key, { value, expiresAt: now + CACHE_TTL_MS });
  return value;
}

/* -------------------------------------------------------------- */
/*  Router                                                          */
/* -------------------------------------------------------------- */
export const airQualityRouter = router({
  isLive: publicProcedure.query(() => ({ isLive: !!ENV.googlePollenApiKey })),

  current: publicProcedure
    .input(
      z.object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
      }),
    )
    .query(async ({ input }) => getAir(input.lat, input.lng)),
});
