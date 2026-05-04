import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  } as TrpcContext;
}

describe("air.isLive", () => {
  it("API anahtarına göre canlı modu raporlar", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.air.isLive();
    expect(typeof result.isLive).toBe("boolean");
  });
});

describe("air.current", () => {
  it("Ankara merkezi için hava kalitesi verisi döndürür", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.air.current({ lat: 39.9334, lng: 32.8597 });
    expect(Array.isArray(result.indexes)).toBe(true);
    expect(result.indexes.length).toBeGreaterThan(0);
    expect(Array.isArray(result.pollutants)).toBe(true);
    expect(result.pollutants.length).toBeGreaterThanOrEqual(3);
    for (const idx of result.indexes) {
      expect(typeof idx.aqi).toBe("number");
      expect(idx.color).toMatch(/^#/);
    }
    for (const p of result.pollutants) {
      expect(typeof p.code).toBe("string");
      expect(typeof p.concentration).toBe("number");
    }
  }, 30_000);

  it("Geçersiz enlemde hata fırlatır", async () => {
    const caller = appRouter.createCaller(createCtx());
    await expect(
      caller.air.current({ lat: 999, lng: 0 }),
    ).rejects.toThrow();
  });
});
