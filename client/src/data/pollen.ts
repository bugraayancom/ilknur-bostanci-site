export const UPI_SCALE: { value: number; label: string; color: string; description: string }[] = [
  { value: 0, label: "Yok", color: "#cbd5e1", description: "Belirtilen bölgede polen tespit edilmedi." },
  { value: 1, label: "Çok Düşük", color: "#84cc16", description: "Çok yüksek alerjisi olanlarda nadiren belirti oluşturur." },
  { value: 2, label: "Düşük", color: "#22c55e", description: "Polene yüksek düzeyde alerjisi olan kişilerde belirti görülebilir." },
  { value: 3, label: "Orta", color: "#f59e0b", description: "Polene alerjisi olan kişilerin önemli kısmında belirti görülür." },
  { value: 4, label: "Yüksek", color: "#f97316", description: "Polene alerjisi olan çoğu kişide belirgin şikayet beklenir." },
  { value: 5, label: "Çok Yüksek", color: "#dc2626", description: "Alerjisi olan herkeste şiddetli belirtiler beklenir; önlem alın." },
];

export const POLLEN_LAYER_OPTIONS = [
  { id: "TREE_UPI", label: "Ağaç", short: "Ağaç poleni", icon: "🌳" },
  { id: "GRASS_UPI", label: "Çimen", short: "Çimen poleni", icon: "🌾" },
  { id: "WEED_UPI", label: "Ot", short: "Ot poleni", icon: "🌿" },
] as const;

export type PollenLayerId = (typeof POLLEN_LAYER_OPTIONS)[number]["id"];

export function upiColor(upi: number) {
  return UPI_SCALE[Math.max(0, Math.min(5, upi))]?.color ?? "#cbd5e1";
}

export function upiLabel(upi: number) {
  return UPI_SCALE[Math.max(0, Math.min(5, upi))]?.label ?? "Yok";
}

export function recommendationFor(upi: number): { tone: "ok" | "caution" | "warn"; lines: string[] } {
  if (upi <= 1)
    return {
      tone: "ok",
      lines: [
        "Polen seviyesi düşük; açık hava etkinlikleri için uygun bir gün.",
        "Yine de belirtileriniz devam ediyorsa hekiminize danışın.",
      ],
    };
  if (upi <= 3)
    return {
      tone: "caution",
      lines: [
        "Hassas kişilerde belirti gözlenebilir; uzun süreli açık hava aktivitelerini sabah saatlerinde sınırlandırın.",
        "Pencerelerinizi sabah erken saatlerde kapalı tutmayı tercih edin.",
        "Reçeteli ilaçlarınızı düzenli olarak kullanmayı ihmal etmeyin.",
      ],
    };
  return {
    tone: "warn",
    lines: [
      "Polen seviyesi yüksek; mümkünse açık havada uzun süre kalmayın.",
      "Dışarı çıkarken güneş gözlüğü ve gerekiyorsa maske kullanın.",
      "Eve döndüğünüzde yüzünüzü yıkayın, kıyafetlerinizi değiştirin.",
      "Belirtileriniz şiddetlenirse mutlaka hekiminize başvurun.",
    ],
  };
}

export const TR_DAY_NAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
export const TR_MONTH_NAMES = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];

export function formatTrDate(iso: string) {
  // iso = yyyy-mm-dd
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const day = date.getUTCDate();
  const month = TR_MONTH_NAMES[date.getUTCMonth()];
  const dow = TR_DAY_NAMES[date.getUTCDay()];
  return { short: `${day} ${month}`, long: `${day} ${month} ${y} • ${dow}`, dow };
}


/* -------------------------------------------------------------- */
/*  Hassas grup sekmeleri (Pollen API healthRecommendations sırası) */
/* -------------------------------------------------------------- */
export const AUDIENCE_TABS = [
  {
    id: "general",
    label: "Genel Halk",
    short: "Genel",
    description: "Sağlıklı yetişkinler ve günlük aktiviteler için genel öneriler.",
    icon: "👥",
  },
  {
    id: "elderly",
    label: "Hassas Gruplar",
    short: "Hassas",
    description: "Çocuklar, yaşlılar ve hamileler için ilave önlemler.",
    icon: "👶",
  },
  {
    id: "lung",
    label: "Astım & Akciğer",
    short: "Astım",
    description: "Astım, KOAH ve kronik akciğer hastalığı olanlara özel öneriler.",
    icon: "🫁",
  },
  {
    id: "athletes",
    label: "Spor Yapanlar",
    short: "Spor",
    description: "Açık havada egzersiz veya spor yapanlar için öneriler.",
    icon: "🏃",
  },
] as const;

export type AudienceId = (typeof AUDIENCE_TABS)[number]["id"];

/* -------------------------------------------------------------- */
/*  Bitki Türkçe sözlüğü                                            */
/*  (Pollen API'nin döndürdüğü `code` alanına göre)                 */
/* -------------------------------------------------------------- */
export type PlantTranslation = {
  name: string;
  latin?: string;
  type: "TREE" | "GRASS" | "WEED";
  emoji: string;
  shortDesc: string;
};

export const PLANT_TR: Record<string, PlantTranslation> = {
  ALDER: { name: "Kızılağaç", latin: "Alnus", type: "TREE", emoji: "🌳",
    shortDesc: "Ankara çevresinde dere kenarlarında bulunur; erken ilkbahar polen kaynağıdır." },
  ASH: { name: "Dişbudak", latin: "Fraxinus", type: "TREE", emoji: "🌳",
    shortDesc: "Bahar başlarında çiçeklenen yaygın bir park ağacıdır." },
  BIRCH: { name: "Huş Ağacı", latin: "Betula", type: "TREE", emoji: "🌳",
    shortDesc: "Türkiye'nin en güçlü alerjenlerinden biri; mart–nisan zirvede." },
  COTTONWOOD: { name: "Kavak", latin: "Populus", type: "TREE", emoji: "🌳",
    shortDesc: "Beyaz tüylü tohumları ile bilinir; ilkbaharda yoğun polen üretir." },
  ELM: { name: "Karaağaç", latin: "Ulmus", type: "TREE", emoji: "🌳",
    shortDesc: "Şubat–nisan arasında çiçeklenen geniş yapraklı ağaç." },
  MAPLE: { name: "Akçaağaç", latin: "Acer", type: "TREE", emoji: "🌳",
    shortDesc: "Park ve bahçelerde yaygın; orta düzeyde alerjen." },
  OLIVE: { name: "Zeytin", latin: "Olea europaea", type: "TREE", emoji: "🫒",
    shortDesc: "Akdeniz iklimine özgü; mayıs–haziran arası polen üretir." },
  JUNIPER: { name: "Ardıç", latin: "Juniperus", type: "TREE", emoji: "🌲",
    shortDesc: "Ankara çevresinde yaygın; kış sonu–ilkbahar polen kaynağı." },
  OAK: { name: "Meşe", latin: "Quercus", type: "TREE", emoji: "🌳",
    shortDesc: "Geç ilkbaharda yoğun polen üreten geniş yapraklı ağaç." },
  PINE: { name: "Çam", latin: "Pinus", type: "TREE", emoji: "🌲",
    shortDesc: "Sarı polen bulutları ile dikkat çeker; alerjen seviyesi orta." },
  CYPRESS_PINE: { name: "Servi & Selvi", latin: "Cupressaceae", type: "TREE", emoji: "🌲",
    shortDesc: "Servigiller ailesi; kış sonu polenleri yoğunlaşır." },
  HAZEL: { name: "Fındık", latin: "Corylus", type: "TREE", emoji: "🌰",
    shortDesc: "Çok erken ilkbahar (şubat) polen kaynağı." },
  GRAMINALES: { name: "Çayır Otları", latin: "Poaceae", type: "GRASS", emoji: "🌾",
    shortDesc: "Mayıs–temmuz arasında yoğunlaşan en yaygın çimen polen kaynağı." },
  RAGWEED: { name: "Kanaryaotu", latin: "Ambrosia", type: "WEED", emoji: "🌿",
    shortDesc: "Yaz sonu–sonbahar başında etkili güçlü alerjen." },
  MUGWORT: { name: "Pelin Otu", latin: "Artemisia", type: "WEED", emoji: "🌿",
    shortDesc: "Ankara bozkırında yaygın; ağustos–eylül polenleri yüksektir." },
};

export function plantInfoFor(code: string, fallbackName?: string): PlantTranslation {
  return (
    PLANT_TR[code] ?? {
      name: fallbackName || code,
      type: "WEED",
      emoji: "🌿",
      shortDesc: "Bu bitki türü hakkında daha fazla bilgi için hekiminize danışın.",
    }
  );
}
