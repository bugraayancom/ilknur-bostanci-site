import type { Express } from "express";
import { ENV } from "./env";

const TRANSPARENT_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgAAIAAAUAAeImBZsAAAAASUVORK5CYII=",
  "base64",
);

/**
 * Proxies Google Air Quality heatmap tiles. Mounts at:
 *   GET /api/air-tiles/:type/:z/:x/:y
 * where :type is one of UAQI_INDIGO_PERSIAN | UAQI_RED_GREEN |
 *   PM25_INDIGO_PERSIAN | PM10_INDIGO_PERSIAN | NO2_INDIGO_PERSIAN |
 *   O3_INDIGO_PERSIAN | SO2_INDIGO_PERSIAN | CO_INDIGO_PERSIAN
 */
export function registerAirProxy(app: Express) {
  app.get("/api/air-tiles/:type/:z/:x/:y", async (req, res) => {
    const { type, z, x, y } = req.params as Record<string, string>;
    const allowed = new Set([
      "UAQI_INDIGO_PERSIAN",
      "UAQI_RED_GREEN",
      "PM25_INDIGO_PERSIAN",
      "PM10_INDIGO_PERSIAN",
      "NO2_INDIGO_PERSIAN",
      "O3_INDIGO_PERSIAN",
      "SO2_INDIGO_PERSIAN",
      "CO_INDIGO_PERSIAN",
    ]);
    if (!allowed.has(type)) {
      res.status(400).send("Invalid heatmap type");
      return;
    }
    const key = ENV.googlePollenApiKey;
    if (!key) {
      res.set("Cache-Control", "public, max-age=300");
      res.set("Content-Type", "image/png");
      res.send(TRANSPARENT_PNG);
      return;
    }
    try {
      const url = `https://airquality.googleapis.com/v1/mapTypes/${type}/heatmapTiles/${z}/${x}/${y}?key=${key}`;
      const upstream = await fetch(url);
      if (!upstream.ok) {
        res.set("Cache-Control", "public, max-age=300");
        res.set("Content-Type", "image/png");
        res.send(TRANSPARENT_PNG);
        return;
      }
      const arrayBuffer = await upstream.arrayBuffer();
      res.set("Cache-Control", "public, max-age=1800");
      res.set("Content-Type", upstream.headers.get("content-type") || "image/png");
      res.send(Buffer.from(arrayBuffer));
    } catch (err) {
      console.error("[AirProxy] tile fetch failed:", err);
      res.status(502).send("Air quality tile proxy error");
    }
  });
}
