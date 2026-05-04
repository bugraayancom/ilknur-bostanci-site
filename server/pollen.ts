import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { ENV } from "./_core/env";
import { publicProcedure, router } from "./_core/trpc";

/* -------------------------------------------------------------- */
/*  Ankara'nın ana ilçe merkezleri                                 */
/* -------------------------------------------------------------- */
export const ANKARA_DISTRICTS = [
  { id: "cankaya", name: "Çankaya", lat: 39.9034, lng: 32.8632 },
  { id: "kecioren", name: "Keçiören", lat: 39.9908, lng: 32.8638 },
  { id: "yenimahalle", name: "Yenimahalle", lat: 39.9737, lng: 32.7883 },
  { id: "mamak", name: "Mamak", lat: 39.9333, lng: 32.9167 },
  { id: "etimesgut", name: "Etimesgut", lat: 39.9598, lng: 32.6849 },
  { id: "sincan", name: "Sincan", lat: 39.971, lng: 32.5847 },
  { id: "altindag", name: "Altındağ", lat: 39.9614, lng: 32.8927 },
  { id: "pursaklar", name: "Pursaklar", lat: 40.0386, lng: 32.9006 },
  { id: "golbasi", name: "Gölbaşı", lat: 39.7905, lng: 32.8094 },
  { id: "polatli", name: "Polatlı", lat: 39.5839, lng: 32.1469 },
  { id: "beypazari", name: "Beypazarı", lat: 40.1672, lng: 31.9214 },
  { id: "kazan", name: "Kahramankazan", lat: 40.2333, lng: 32.6833 },
  { id: "elmadag", name: "Elmadağ", lat: 39.9203, lng: 33.2306 },
  { id: "haymana", name: "Haymana", lat: 39.4308, lng: 32.4972 },
] as const;

export type DistrictInfo = (typeof ANKARA_DISTRICTS)[number];

/* -------------------------------------------------------------- */
/*  Türkçe tipler                                                  */
/* -------------------------------------------------------------- */
const POLLEN_TYPE_TR: Record<string, string> = {
  TREE: "Ağaç",
  GRASS: "Çimen",
  WEED: "Ot",
};

const UPI_CATEGORY_TR: Record<number, string> = {
  0: "Yok",
  1: "Çok Düşük",
  2: "Düşük",
  3: "Orta",
  4: "Yüksek",
  5: "Çok Yüksek",
};

/* -------------------------------------------------------------- */
/*  Tipler                                                          */
/* -------------------------------------------------------------- */
export type DailyPollen = {
  date: string; // ISO yyyy-mm-dd
  pollenTypes: {
    code: "TREE" | "GRASS" | "WEED";
    displayName: string;
    inSeason: boolean;
    upi: number; // 0-5
    category: string;
    description: string;
    color: string; // hex
    healthRecommendations: string[];
  }[];
  plants: {
    code: string;
    displayName: string;
    inSeason: boolean;
    upi: number;
    category: string;
    color: string;
    pictureUrl?: string;
    pictureCloseupUrl?: string;
    family?: string;
    season?: string;
    specialColors?: string;
    specialShapes?: string;
    crossReactions?: string;
  }[];
};

export type ForecastResult = {
  regionCode: string;
  isLive: boolean;
  daily: DailyPollen[];
};

/* -------------------------------------------------------------- */
/*  Yardımcı fonksiyonlar                                          */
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

function formatDate(d: { year: number; month: number; day: number }) {
  return `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}

function generateMockForecast(lat: number, lng: number, days: number): ForecastResult {
  // Tohumlanmış pseudo-random: konuma göre tutarlı
  const seedBase = Math.abs(Math.round(lat * 1000) + Math.round(lng * 1000));
  const rand = (i: number) => {
    const x = Math.sin(seedBase + i * 9301) * 43758.5453;
    return x - Math.floor(x);
  };
  const today = new Date();
  const COLORS = ["#bdbdbd", "#84cc16", "#22c55e", "#f59e0b", "#f97316", "#dc2626"];
  const PLANT_LIST = [
    { code: "BIRCH", name: "Huş Ağacı", type: "TREE" },
    { code: "ALDER", name: "Kızılağaç", type: "TREE" },
    { code: "OLIVE", name: "Zeytin", type: "TREE" },
    { code: "GRAMINALES", name: "Çimen", type: "GRASS" },
    { code: "RAGWEED", name: "Kanaryaotu", type: "WEED" },
    { code: "MUGWORT", name: "Pelin Otu", type: "WEED" },
  ];
  const daily: DailyPollen[] = [];
  for (let d = 0; d < days; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    const types: DailyPollen["pollenTypes"] = (
      ["TREE", "GRASS", "WEED"] as const
    ).map((code, idx) => {
      const upi = Math.max(0, Math.min(5, Math.round(1 + rand(d * 3 + idx) * 4)));
      return {
        code,
        displayName: POLLEN_TYPE_TR[code],
        inSeason: upi > 0,
        upi,
        category: UPI_CATEGORY_TR[upi],
        description: `${POLLEN_TYPE_TR[code]} polen seviyesi ${UPI_CATEGORY_TR[upi].toLocaleLowerCase("tr-TR")}.`,
        color: COLORS[upi],
        healthRecommendations:
          upi >= 3
            ? [
                "Açık havada uzun süre kalmayın; özellikle sabah saatlerinde dışarı çıkışı sınırlandırın.",
                "Pencereleri kapalı tutun; havalandırmayı öğleden sonra yapın.",
                "Dışarıdan döndüğünüzde yüzünüzü yıkayıp kıyafetlerinizi değiştirin.",
              ]
            : [
                "Polen seviyesi düşük; dışarıda zaman geçirebilirsiniz.",
                "Belirtileriniz devam ederse hekiminize danışın.",
              ],
      };
    });
    const plants = PLANT_LIST.map((p, i) => {
      const upi = Math.max(0, Math.min(5, Math.round(rand(d * 7 + i) * 5)));
      return {
        code: p.code,
        displayName: p.name,
        inSeason: upi > 0,
        upi,
        category: UPI_CATEGORY_TR[upi],
        color: COLORS[upi],
      };
    });
    daily.push({
      date: date.toISOString().slice(0, 10),
      pollenTypes: types,
      plants,
    });
  }
  return { regionCode: "TR", isLive: false, daily };
}

/* -------------------------------------------------------------- */
/*  Basit in-memory cache (1 saat)                                 */
/* -------------------------------------------------------------- */
type CacheEntry = { value: ForecastResult; expiresAt: number };
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 saat

async function fetchLiveForecast(
  lat: number,
  lng: number,
  days: number,
): Promise<ForecastResult> {
  const key = ENV.googlePollenApiKey;
  if (!key) return generateMockForecast(lat, lng, days);

  const url = new URL("https://pollen.googleapis.com/v1/forecast:lookup");
  url.searchParams.set("location.latitude", String(lat));
  url.searchParams.set("location.longitude", String(lng));
  url.searchParams.set("days", String(days));
  url.searchParams.set("languageCode", "tr");
  url.searchParams.set("plantsDescription", "true");
  url.searchParams.set("key", key);

  const resp = await fetch(url.toString());
  if (!resp.ok) {
    console.error("[Pollen] API error", resp.status, await resp.text().catch(() => ""));
    // Fail soft → demo mode for this request
    return generateMockForecast(lat, lng, days);
  }
  const data: any = await resp.json();
  const daily: DailyPollen[] = (data.dailyInfo ?? []).map((d: any) => ({
    date: formatDate(d.date),
    pollenTypes: (d.pollenTypeInfo ?? []).map((p: any) => ({
      code: p.code,
      displayName: p.displayName ?? POLLEN_TYPE_TR[p.code] ?? p.code,
      inSeason: !!p.inSeason,
      upi: p.indexInfo?.value ?? 0,
      category: p.indexInfo?.category ?? UPI_CATEGORY_TR[p.indexInfo?.value ?? 0],
      description: p.indexInfo?.indexDescription ?? "",
      color: colorToHex(p.indexInfo?.color),
      healthRecommendations: p.healthRecommendations ?? [],
    })),
    plants: (d.plantInfo ?? []).map((pl: any) => ({
      code: pl.code,
      displayName: pl.displayName ?? pl.code,
      inSeason: !!pl.inSeason,
      upi: pl.indexInfo?.value ?? 0,
      category: pl.indexInfo?.category ?? UPI_CATEGORY_TR[pl.indexInfo?.value ?? 0],
      color: colorToHex(pl.indexInfo?.color),
      pictureUrl: pl.plantDescription?.picture,
      pictureCloseupUrl: pl.plantDescription?.pictureCloseup,
      family: pl.plantDescription?.family,
      season: pl.plantDescription?.season,
      specialColors: pl.plantDescription?.specialColors,
      specialShapes: pl.plantDescription?.specialShapes,
      crossReactions: pl.plantDescription?.crossReaction,
    })),
  }));
  return { regionCode: data.regionCode ?? "TR", isLive: true, daily };
}

async function getForecast(lat: number, lng: number, days: number) {
  // Tile cache key: 0.05° (~5 km) grid + day count
  const lk = (Math.round(lat * 20) / 20).toFixed(2);
  const ln = (Math.round(lng * 20) / 20).toFixed(2);
  const cacheKey = `${lk}:${ln}:${days}`;
  const now = Date.now();
  const hit = cache.get(cacheKey);
  if (hit && hit.expiresAt > now) return hit.value;
  const value = await fetchLiveForecast(lat, lng, days);
  cache.set(cacheKey, { value, expiresAt: now + CACHE_TTL_MS });
  return value;
}

/* -------------------------------------------------------------- */
/*  tRPC router                                                     */
/* -------------------------------------------------------------- */
export const pollenRouter = router({
  districts: publicProcedure.query(() =>
    ANKARA_DISTRICTS.map(d => ({ id: d.id, name: d.name, lat: d.lat, lng: d.lng })),
  ),

  forecast: publicProcedure
    .input(
      z.object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
        days: z.number().int().min(1).max(5).default(5),
      }),
    )
    .query(async ({ input }) => {
      try {
        return await getForecast(input.lat, input.lng, input.days);
      } catch (err) {
        console.error("[Pollen] forecast failed", err);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Polen verileri alınamadı.",
        });
      }
    }),

  isLive: publicProcedure.query(() => ({
    isLive: !!ENV.googlePollenApiKey,
  })),
});
