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
