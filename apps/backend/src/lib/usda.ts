import { config } from "../config.js";
import { logger } from "../logger.js";

export interface USDAFood {
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
  carbsPer100g: number;
  fiberPer100g: number | null;
  sugarPer100g: number | null;
  sodiumPer100g: number | null;
}

const SEARCH_URL = "https://api.nal.usda.gov/fdc/v1/foods/search";

/**
 * Search foods by name in USDA FoodData Central.
 * Falls back to DEMO_KEY (heavily rate-limited) when no key is configured.
 */
export async function searchUSDA(
  query: string,
  pageSize = 10,
): Promise<USDAFood[]> {
  try {
    const url = new URL(SEARCH_URL);
    url.searchParams.set("query", query);
    url.searchParams.set("pageSize", String(pageSize));
    url.searchParams.set("api_key", config.external.usdaApiKey);
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data: any = await res.json();
    if (!Array.isArray(data.foods)) return [];

    return data.foods.map((f: any): USDAFood => {
      const get = (name: string) =>
        f.foodNutrients?.find(
          (n: any) => n.nutrientName?.toLowerCase() === name.toLowerCase(),
        )?.value ?? null;
      const calories = get("Energy") ?? get("Energy (Atwater General Factors)");
      return {
        name: f.description ?? "Food",
        caloriesPer100g: calories ?? 0,
        proteinPer100g: get("Protein") ?? 0,
        fatPer100g: get("Total lipid (fat)") ?? 0,
        carbsPer100g: get("Carbohydrate, by difference") ?? 0,
        fiberPer100g: get("Fiber, total dietary"),
        sugarPer100g: get("Sugars, total including NLEA"),
        sodiumPer100g: get("Sodium, Na"),
      };
    });
  } catch (err) {
    logger.warn({ err, query }, "USDA lookup failed");
    return [];
  }
}
