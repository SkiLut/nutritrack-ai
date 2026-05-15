import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { lookupBarcode } from "../src/lib/openfoodfacts.js";

const originalFetch = global.fetch;

describe("OpenFoodFacts lookup", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("returns null when API responds with status 0", async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ status: 0 }), { status: 200 }),
      );
    const result = await lookupBarcode("0000000000000");
    expect(result).toBeNull();
  });

  it("parses Ukrainian product fields when available", async () => {
    global.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 1,
          product: {
            product_name_uk: "Молоко",
            brands: "Простонаше",
            serving_quantity: 200,
            nutriments: {
              "energy-kcal_100g": 60,
              proteins_100g: 3.2,
              fat_100g: 2.5,
              carbohydrates_100g: 4.7,
            },
            image_front_url: "https://example.com/m.png",
            ingredients_text_uk: "Молоко",
          },
        }),
        { status: 200 },
      ),
    );

    const result = await lookupBarcode("482000010001");
    expect(result).not.toBeNull();
    expect(result?.name).toBe("Молоко");
    expect(result?.brand).toBe("Простонаше");
    expect(result?.caloriesPer100g).toBe(60);
    expect(result?.imageUrl).toContain("example.com");
  });

  it("returns null on network errors", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("boom"));
    const result = await lookupBarcode("1");
    expect(result).toBeNull();
  });
});
