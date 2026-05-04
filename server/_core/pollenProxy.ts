import type { Express } from "express";
import { ENV } from "./env";

/**
 * Proxies Google Pollen API heatmap tile requests so the API key is never
 * exposed to the browser. Mounts at:
 *   GET /api/pollen-tiles/:type/:z/:x/:y
 * where :type ∈ TREE_UPI | GRASS_UPI | WEED_UPI
 */
export function registerPollenProxy(app: Express) {
  app.get("/api/pollen-tiles/:type/:z/:x/:y", async (req, res) => {
    const { type, z, x, y } = req.params as Record<string, string>;
    const allowed = new Set(["TREE_UPI", "GRASS_UPI", "WEED_UPI"]);
    if (!allowed.has(type)) {
      res.status(400).send("Invalid heatmap type");
      return;
    }
    const key = ENV.googlePollenApiKey;
    if (!key) {
      // Return a transparent 1x1 PNG so map silently falls back to base layer.
      res.set("Cache-Control", "public, max-age=300");
      res.set("Content-Type", "image/png");
      const transparent = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgAAIAAAUAAeImBZsAAAAASUVORK5CYII=",
        "base64",
      );
      res.send(transparent);
      return;
    }
    try {
      const url = `https://pollen.googleapis.com/v1/mapTypes/${type}/heatmapTiles/${z}/${x}/${y}?key=${key}`;
      const upstream = await fetch(url);
      if (!upstream.ok) {
        // Tile may not exist at this zoom/coords for this region. Send transparent.
        res.set("Cache-Control", "public, max-age=300");
        res.set("Content-Type", "image/png");
        const transparent = Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgAAIAAAUAAeImBZsAAAAASUVORK5CYII=",
          "base64",
        );
        res.send(transparent);
        return;
      }
      const arrayBuffer = await upstream.arrayBuffer();
      res.set("Cache-Control", "public, max-age=1800");
      res.set("Content-Type", upstream.headers.get("content-type") || "image/png");
      res.send(Buffer.from(arrayBuffer));
    } catch (err) {
      console.error("[PollenProxy] tile fetch failed:", err);
      res.status(502).send("Pollen tile proxy error");
    }
  });
}
