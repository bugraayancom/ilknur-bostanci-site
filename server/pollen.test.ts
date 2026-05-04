/**
 * Polen router için entegrasyon testleri.
 * - districts: deterministik sabit liste
 * - isLive: GOOGLE_POLLEN_API_KEY env değişkeniyle uyumlu
 * - forecast: gerçek anahtar varsa Google Pollen API'ye canlı çağrı yapar
 *
 * Anahtar eksikse forecast testi atlanır; var ise mock değil canlı veri beklenir.
 */
import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function publicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("pollen router", () => {
  const caller = appRouter.createCaller(publicCtx());

  it("returns Ankara district list", async () => {
    const districts = await caller.pollen.districts();
    expect(Array.isArray(districts)).toBe(true);
    expect(districts.length).toBeGreaterThanOrEqual(10);
    const cankaya = districts.find((d) => d.id === "cankaya");
    expect(cankaya).toBeDefined();
    expect(cankaya?.lat).toBeGreaterThan(39);
    expect(cankaya?.lat).toBeLessThan(40);
  });

  it("isLive matches presence of GOOGLE_POLLEN_API_KEY", async () => {
    const status = await caller.pollen.isLive();
    expect(status.isLive).toBe(!!process.env.GOOGLE_POLLEN_API_KEY);
  });

  const hasKey = !!process.env.GOOGLE_POLLEN_API_KEY;
  const itLive = hasKey ? it : it.skip;

  itLive(
    "forecast returns live data from Google Pollen API for Çankaya",
    async () => {
      const res = await caller.pollen.forecast({
        lat: 39.9034,
        lng: 32.8632,
        days: 3,
      });
      // Live response should have isLive=true and 3 daily entries
      expect(res.isLive).toBe(true);
      expect(res.daily.length).toBeGreaterThanOrEqual(1);
      const day0 = res.daily[0]!;
      expect(typeof day0.date).toBe("string");
      // Pollen types should at least include the three top-level codes
      const codes = day0.pollenTypes.map((p) => p.code);
      ["TREE", "GRASS", "WEED"].forEach((code) => {
        expect(codes).toContain(code);
      });
      // UPI numeric within 0-5 range
      day0.pollenTypes.forEach((p) => {
        expect(typeof p.upi).toBe("number");
        expect(p.upi).toBeGreaterThanOrEqual(0);
        expect(p.upi).toBeLessThanOrEqual(5);
      });
    },
    20_000,
  );
});
