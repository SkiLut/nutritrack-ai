import { config } from "../config.js";
import { logger } from "../logger.js";

export interface OFFProduct {
  barcode: string;
  name: string;
  brand: string | null;
  servingSizeG: number;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
  fiberPer100g: number | null;
  sugarPer100g: number | null;
  sodiumPer100g: number | null;
  imageUrl: string | null;
  ingredients: string | null;
}

const OFF_URL = "https://world.openfoodfacts.org/api/v2/product";

/**
 * Look up a product by barcode using OpenFoodFacts.
 * Returns null when the product is unknown.
 */
export async function lookupBarcode(barcode: string): Promise<OFFProduct | null> {
  try {
    const res = await fetch(`${OFF_URL}/${encodeURIComponent(barcode)}.json`, {
      headers: {
        "User-Agent": config.external.offUserAgent,
        Accept: "application/json",
      },
    });
    if (!res.ok) return null;
    const json: any = await res.json();
    if (json.status !== 1 || !json.product) return null;

    const p = json.product;
    const n = p.nutriments ?? {};
    const parsed: OFFProduct = {
      barcode,
      name:
        p.product_name_uk ||
        p.product_name_ua ||
        p.product_name_en ||
        p.product_name ||
        "Unknown product",
      brand: (p.brands || "").split(",")[0]?.trim() || null,
      servingSizeG: parseNumber(p.serving_quantity) ?? 100,
      caloriesPer100g: parseNumber(n["energy-kcal_100g"]) ?? 0,
      proteinPer100g: parseNumber(n.proteins_100g) ?? 0,
      fatPer100g: parseNumber(n.fat_100g) ?? 0,
      carbsPer100g: parseNumber(n.carbohydrates_100g) ?? 0,
      fiberPer100g: parseNumber(n.fiber_100g),
      sugarPer100g: parseNumber(n.sugars_100g),
      sodiumPer100g: parseNumber(n.sodium_100g),
      imageUrl: p.image_front_url || p.image_url || null,
      ingredients:
        p.ingredients_text_uk ||
        p.ingredients_text_ua ||
        p.ingredients_text_en ||
        p.ingredients_text ||
        null,
    };
    return parsed;
  } catch (err) {
    logger.warn({ err, barcode }, "OpenFoodFacts lookup failed");
    return null;
  }
}

function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number.parseFloat(String(value));
  return Number.isFinite(n) ? n : null;
}
