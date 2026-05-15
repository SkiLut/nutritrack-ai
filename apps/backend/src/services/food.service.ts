import { prisma } from "../prisma.js";
import { lookupBarcode } from "../lib/openfoodfacts.js";
import { searchUSDA } from "../lib/usda.js";
import type { FoodItem } from "@nutritrack/shared";

function toFoodItem(food: any): FoodItem {
  return {
    id: food.id,
    name: food.name,
    brand: food.brand,
    barcode: food.barcode,
    source: food.source,
    servingSizeG: food.servingSizeG,
    per100g: {
      calories: food.caloriesPer100g,
      protein: food.proteinPer100g,
      fat: food.fatPer100g,
      carbs: food.carbsPer100g,
      fiber: food.fiberPer100g ?? undefined,
      sugar: food.sugarPer100g ?? undefined,
      sodium: food.sodiumPer100g ?? undefined,
    },
    imageUrl: food.imageUrl,
  };
}

export async function searchFoods(
  query: string,
  options: { userId?: string; limit?: number } = {},
): Promise<FoodItem[]> {
  const limit = Math.min(50, options.limit ?? 20);
  const trimmed = query.trim();
  if (!trimmed) return [];

  const local = await prisma.food.findMany({
    where: {
      OR: [
        { name: { contains: trimmed, mode: "insensitive" } },
        { brand: { contains: trimmed, mode: "insensitive" } },
      ],
    },
    take: limit,
    orderBy: { name: "asc" },
  });

  if (local.length >= limit) return local.map(toFoodItem);

  const remote = await searchUSDA(trimmed, limit - local.length);
  const remoteFoods: FoodItem[] = [];
  for (const item of remote) {
    const created = await prisma.food.upsert({
      where: { id: deriveDeterministicId(item.name, "usda") },
      update: {},
      create: {
        id: deriveDeterministicId(item.name, "usda"),
        name: item.name,
        source: "usda",
        caloriesPer100g: item.caloriesPer100g,
        proteinPer100g: item.proteinPer100g,
        fatPer100g: item.fatPer100g,
        carbsPer100g: item.carbsPer100g,
        fiberPer100g: item.fiberPer100g ?? undefined,
        sugarPer100g: item.sugarPer100g ?? undefined,
        sodiumPer100g: item.sodiumPer100g ?? undefined,
      },
    });
    remoteFoods.push(toFoodItem(created));
  }

  return [...local.map(toFoodItem), ...remoteFoods];
}

export async function getOrCreateFromBarcode(
  barcode: string,
): Promise<FoodItem | null> {
  const existing = await prisma.food.findUnique({ where: { barcode } });
  if (existing) return toFoodItem(existing);

  const product = await lookupBarcode(barcode);
  if (!product) return null;

  const created = await prisma.food.create({
    data: {
      name: product.name,
      brand: product.brand,
      barcode: product.barcode,
      source: "openfoodfacts",
      servingSizeG: product.servingSizeG,
      caloriesPer100g: product.caloriesPer100g,
      proteinPer100g: product.proteinPer100g,
      fatPer100g: product.fatPer100g,
      carbsPer100g: product.carbsPer100g,
      fiberPer100g: product.fiberPer100g ?? undefined,
      sugarPer100g: product.sugarPer100g ?? undefined,
      sodiumPer100g: product.sodiumPer100g ?? undefined,
      imageUrl: product.imageUrl ?? undefined,
      ingredients: product.ingredients ?? undefined,
    },
  });
  await prisma.barcodeProduct.create({
    data: {
      barcode,
      foodId: created.id,
      rawPayload: product as any,
    },
  });
  return toFoodItem(created);
}

export async function createCustomFood(
  userId: string,
  input: {
    name: string;
    brand?: string;
    servingSizeG?: number;
    caloriesPer100g: number;
    proteinPer100g?: number;
    fatPer100g?: number;
    carbsPer100g?: number;
  },
): Promise<FoodItem> {
  const food = await prisma.food.create({
    data: {
      ...input,
      source: "user",
      createdById: userId,
      servingSizeG: input.servingSizeG ?? 100,
      proteinPer100g: input.proteinPer100g ?? 0,
      fatPer100g: input.fatPer100g ?? 0,
      carbsPer100g: input.carbsPer100g ?? 0,
    },
  });
  return toFoodItem(food);
}

export async function getFood(id: string): Promise<FoodItem | null> {
  const food = await prisma.food.findUnique({ where: { id } });
  return food ? toFoodItem(food) : null;
}

function deriveDeterministicId(name: string, source: string): string {
  // Stable UUID-like value (not cryptographically meaningful) so the same
  // USDA result keeps the same row across searches.
  const base = `${source}:${name.toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (hash * 31 + base.charCodeAt(i)) >>> 0;
  }
  const hex = hash.toString(16).padStart(8, "0");
  return `00000000-0000-4000-8000-0000${hex}`;
}

export { toFoodItem };
