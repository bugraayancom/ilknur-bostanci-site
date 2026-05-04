import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Wind, AlertCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type Pollutant = {
  code: string;
  displayName: string;
  fullName: string;
  concentration: number;
  units: string;
  sources?: string;
  effects?: string;
};

type Index = {
  code: string;
  displayName: string;
  aqi: number;
  category: string;
  color: string;
  dominantPollutant?: string;
};

type Props = {
  isLive: boolean;
  indexes: Index[];
  pollutants: Pollutant[];
  compact?: boolean;
};

// WHO 2021 yıllık kılavuz değerleri (kabaca; günlük değer farklıdır)
const POLLUTANT_LIMITS: Record<string, { good: number; moderate: number; units: string }> = {
  pm25: { good: 15, moderate: 35, units: "µg/m³" },
  pm10: { good: 45, moderate: 100, units: "µg/m³" },
  o3: { good: 50, moderate: 100, units: "ppb" },
  no2: { good: 25, moderate: 50, units: "ppb" },
  so2: { good: 20, moderate: 75, units: "ppb" },
  co: { good: 4500, moderate: 9000, units: "ppb" },
};

function pollutantSeverity(code: string, value: number) {
  const lim = POLLUTANT_LIMITS[code];
  if (!lim) return { color: "#94a3b8", label: "Bilinmiyor", pct: 50 };
  if (value <= lim.good) return { color: "#22c55e", label: "İyi", pct: Math.min(100, (value / lim.good) * 50) };
  if (value <= lim.moderate)
    return {
      color: "#facc15",
      label: "Orta",
      pct: 50 + Math.min(50, ((value - lim.good) / (lim.moderate - lim.good)) * 30),
    };
  return {
    color: "#ef4444",
    label: "Yüksek",
    pct: Math.min(100, 80 + ((value - lim.moderate) / lim.moderate) * 20),
  };
}

export default function AirQualityCard({ isLive, indexes, pollutants, compact }: Props) {
  const trIdx = indexes.find(i => i.code === "tur_havaizleme");
  const uaqi = indexes.find(i => i.code === "uaqi");
  const main = trIdx ?? uaqi;
  const dominant = main?.dominantPollutant
    ? pollutants.find(p => p.code === main.dominantPollutant)
    : undefined;

  return (
    <Card className="border-border/60">
      <CardContent className={compact ? "p-4" : "p-5"}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              <Wind className="w-3.5 h-3.5" />
              Hava Kalitesi
              {!isLive && (
                <Badge variant="outline" className="text-[10px] py-0 h-4 ml-1">
                  demo
                </Badge>
              )}
            </div>
            <div className="flex items-baseline gap-3 mt-2 flex-wrap">
              {main && (
                <>
                  <div
                    className="px-3 py-1.5 rounded-full text-white font-semibold text-base"
                    style={{ backgroundColor: main.color }}
                  >
                    {main.aqi}
                  </div>
                  <div>
                    <div className="font-medium leading-tight">{main.category}</div>
                    <div className="text-xs text-muted-foreground">{main.displayName}</div>
                  </div>
                </>
              )}
            </div>
          </div>
          {uaqi && trIdx && uaqi.code !== trIdx.code && (
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Universal AQI
              </div>
              <div
                className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium text-white"
                style={{ backgroundColor: uaqi.color }}
              >
                {uaqi.aqi} · {uaqi.category}
              </div>
            </div>
          )}
        </div>

        {dominant && (
          <div className="mt-3 text-xs text-muted-foreground flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            Bugün havayı en çok etkileyen kirletici:{" "}
            <span className="font-medium text-foreground">{dominant.displayName}</span> (
            {dominant.fullName})
          </div>
        )}

        {pollutants.length > 0 && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {pollutants.map(p => {
              const sev = pollutantSeverity(p.code, p.concentration);
              return (
                <Tooltip key={p.code}>
                  <TooltipTrigger asChild>
                    <div className="rounded-lg border border-border/50 bg-background/60 p-2.5 cursor-help">
                      <div className="flex items-baseline justify-between">
                        <span className="font-medium text-sm">{p.displayName}</span>
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded text-white"
                          style={{ backgroundColor: sev.color }}
                        >
                          {sev.label}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {p.concentration.toFixed(1)}{" "}
                        <span className="opacity-70">{p.units}</span>
                      </div>
                      <div className="h-1.5 mt-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${sev.pct}%`, backgroundColor: sev.color }}
                        />
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-xs leading-relaxed">
                    <div className="font-semibold mb-1">{p.fullName}</div>
                    {p.effects && <div>{p.effects}</div>}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
