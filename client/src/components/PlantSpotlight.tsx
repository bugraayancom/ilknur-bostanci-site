import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { plantInfoFor, upiColor, upiLabel, PLANT_TR } from "@/data/pollen";
import { Sparkles, Calendar, AlertTriangle } from "lucide-react";

type PlantData = {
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
};

type Props = {
  plants: PlantData[];
  title?: string;
  description?: string;
};

export default function PlantSpotlight({ plants, title, description }: Props) {
  const [active, setActive] = useState<PlantData | null>(null);

  // Önce mevsiminde olanlar + UPI yüksek olanlar; geri kalanlar
  const ordered = useMemo(() => {
    const list = [...plants];
    list.sort((a, b) => {
      if (a.inSeason !== b.inSeason) return a.inSeason ? -1 : 1;
      return b.upi - a.upi;
    });
    return list;
  }, [plants]);

  const inSeasonCount = ordered.filter(p => p.inSeason).length;
  const totalCount = ordered.length;

  return (
    <section id="bitkiler" className="py-12 sm:py-16 bg-secondary/40">
      <div className="container max-w-6xl">
        <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
          <div>
            <Badge variant="secondary" className="mb-3">
              <Sparkles className="w-3 h-3 mr-1" />
              {totalCount > 0
                ? `${inSeasonCount} / ${totalCount} bitki şu an mevsiminde`
                : "Bitki verisi yükleniyor…"}
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-display font-semibold tracking-tight">
              {title ?? "Ankara'da Bugün Etkin Bitki Türleri"}
            </h2>
            <p className="text-muted-foreground mt-2 max-w-2xl">
              {description ??
                "Google Pollen API'nin Ankara bölgesi için sağladığı her bir bitki türü için anlık polen yoğunluğu, mevsim bilgisi ve çapraz reaksiyon detayları. Detay için bir bitkiye dokunun."}
            </p>
          </div>
        </div>

        {totalCount === 0 && (
          <div className="rounded-xl border border-dashed border-border/60 bg-background/60 p-8 text-center text-sm text-muted-foreground">
            İlçe ve gün seçildikten sonra bitki türleri burada listelenecektir.
          </div>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {ordered.map(plant => {
            const tr = plantInfoFor(plant.code, plant.displayName);
            const color = plant.color || upiColor(plant.upi);
            return (
              <button
                key={plant.code}
                onClick={() => setActive(plant)}
                className="text-left group"
              >
                <Card className="h-full hover:shadow-md transition-shadow border-border/60 group-hover:border-primary/40">
                  <CardContent className="p-4 flex flex-col gap-2 h-full">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-2xl leading-none">{tr.emoji}</div>
                      <div
                        className="w-9 h-9 rounded-full grid place-items-center text-white text-sm font-semibold shrink-0"
                        style={{ backgroundColor: color }}
                        aria-label={`UPI ${plant.upi}`}
                      >
                        {plant.upi}
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold leading-snug">{tr.name}</div>
                      {tr.latin && (
                        <div className="text-[11px] text-muted-foreground italic">{tr.latin}</div>
                      )}
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-muted-foreground">
                        {upiLabel(plant.upi)}
                      </span>
                      {plant.inSeason ? (
                        <Badge
                          variant="secondary"
                          className="text-[10px] py-0 h-5 bg-emerald-100 text-emerald-800 border-emerald-200"
                        >
                          Mevsiminde
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] py-0 h-5 text-muted-foreground"
                        >
                          Mevsim dışı
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </div>

        {/* Sağa hizalı not */}
        <p className="text-xs text-muted-foreground mt-4 text-right">
          Bitki ad ve açıklamaları Türkçeleştirilmiştir; veriler Google Pollen API'den canlı olarak alınır.
        </p>
      </div>

      {/* Detay diyaloğu */}
      <Dialog open={!!active} onOpenChange={open => !open && setActive(null)}>
        <DialogContent className="max-w-lg">
          {active && (() => {
            const tr = plantInfoFor(active.code, active.displayName);
            const color = active.color || upiColor(active.upi);
            const pic = active.pictureCloseupUrl || active.pictureUrl;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl flex items-center gap-2">
                    <span>{tr.emoji}</span>
                    <span>{tr.name}</span>
                    <span
                      className="ml-auto w-9 h-9 rounded-full grid place-items-center text-white text-sm font-semibold"
                      style={{ backgroundColor: color }}
                    >
                      {active.upi}
                    </span>
                  </DialogTitle>
                  {tr.latin && (
                    <DialogDescription className="italic">{tr.latin}</DialogDescription>
                  )}
                </DialogHeader>

                {pic && (
                  <div className="rounded-lg overflow-hidden border border-border/60">
                    <img
                      src={pic}
                      alt={tr.name}
                      className="w-full h-44 object-cover"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="space-y-3 text-sm">
                  <p className="text-foreground/90">{tr.shortDesc}</p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-md bg-muted/40 p-3">
                      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        Polen Yoğunluğu
                      </div>
                      <div className="font-semibold mt-0.5">
                        {upiLabel(active.upi)} ({active.upi}/5)
                      </div>
                    </div>
                    <div className="rounded-md bg-muted/40 p-3">
                      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        Mevsim Durumu
                      </div>
                      <div className="font-semibold mt-0.5 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {active.inSeason ? "Aktif mevsim" : "Mevsim dışı"}
                      </div>
                    </div>
                  </div>

                  {active.season && (
                    <div className="rounded-md bg-muted/40 p-3">
                      <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                        Mevsim Aralığı
                      </div>
                      <div>{active.season}</div>
                    </div>
                  )}

                  {active.crossReactions && (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900">
                      <div className="text-[11px] uppercase tracking-wide font-medium mb-1 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Çapraz Reaksiyon
                      </div>
                      <div className="text-sm">{active.crossReactions}</div>
                    </div>
                  )}

                  {(active.specialColors || active.specialShapes || active.family) && (
                    <div className="rounded-md bg-muted/40 p-3 space-y-1 text-[13px]">
                      {active.family && (
                        <div>
                          <span className="text-muted-foreground">Familya: </span>
                          <span className="font-medium">{active.family}</span>
                        </div>
                      )}
                      {active.specialColors && (
                        <div>
                          <span className="text-muted-foreground">Renk özellikleri: </span>
                          {active.specialColors}
                        </div>
                      )}
                      {active.specialShapes && (
                        <div>
                          <span className="text-muted-foreground">Görsel ipuçları: </span>
                          {active.specialShapes}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </section>
  );
}

// Bitkilerden hangileri "her durumda" gösterilmeli (yedek liste)
export function knownPlantCodes() {
  return Object.keys(PLANT_TR);
}
