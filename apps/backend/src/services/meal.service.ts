import { prisma } from "../prisma.js";
import { isoDate, todayIso, toIsoDate } from "../lib/date.js";
import { badRequest, notFound } from "../lib/errors.js";
import { nutritionForGrams } from "@nutritrack/shared";
import type {
  DailySummary,
  FoodEntry,
  MealType,
  NutritionFacts,
} from "@nutritrack/shared";
import { toFoodItem } from "./food.service.js";

function toEntry(row: any): FoodEntry {
  return {
    id: row.id,
    date: toIsoDate(row.date),
    mealType: row.mealType as MealType,
    grams: row.grams,
    source: row.source,
    food: toFoodItem(row.food),
    nutrition: {
      calories: row.caloriesKcal,
      protein: row.proteinG,
      fat: row.fatG,
      carbs: row.carbsG,
    },
    createdAt: row.createdAt.toISOString(),
  };
}

export interface AddEntryInput {
  foodId: string;
  date?: string;
  mealType: MealType;
  grams: number;
  source?: "manual" | "barcode" | "ai_photo" | "ocr";
  imageUrl?: string;
}

export async function addEntry(
  userId: string,
  input: AddEntryInput,
): Promise<FoodEntry> {
  if (input.grams <= 0) throw badRequest("grams must be > 0");
  const food = await prisma.food.findUnique({ where: { id: input.foodId } });
  if (!food) throw notFound("Food not found");

  const date = isoDate(input.date ?? todayIso());
  const facts = nutritionForGrams(
    {
      calories: food.caloriesPer100g,
      protein: food.proteinPer100g,
      fat: food.fatPer100g,
      carbs: food.carbsPer100g,
    },
    input.grams,
  );

  const entry = await prisma.foodEntry.create({
    data: {
      userId,
      foodId: food.id,
      mealType: input.mealType,
      date,
      grams: input.grams,
      caloriesKcal: facts.calories,
      proteinG: facts.protein,
      fatG: facts.fat,
      carbsG: facts.carbs,
      source: input.source ?? "manual",
      imageUrl: input.imageUrl,
    },
    include: { food: true },
  });
  return toEntry(entry);
}

export async function updateEntry(
  userId: string,
  entryId: string,
  input: { grams?: number; mealType?: MealType },
): Promise<FoodEntry> {
  const entry = await prisma.foodEntry.findUnique({
    where: { id: entryId },
    include: { food: true },
  });
  if (!entry || entry.userId !== userId) throw notFound("Entry not found");

  const grams = input.grams ?? entry.grams;
  if (grams <= 0) throw badRequest("grams must be > 0");
  const facts = nutritionForGrams(
    {
      calories: entry.food.caloriesPer100g,
      protein: entry.food.proteinPer100g,
      fat: entry.food.fatPer100g,
      carbs: entry.food.carbsPer100g,
    },
    grams,
  );

  const updated = await prisma.foodEntry.update({
    where: { id: entryId },
    data: {
      grams,
      mealType: input.mealType ?? entry.mealType,
      caloriesKcal: facts.calories,
      proteinG: facts.protein,
      fatG: facts.fat,
      carbsG: facts.carbs,
    },
    include: { food: true },
  });
  return toEntry(updated);
}

export async function deleteEntry(
  userId: string,
  entryId: string,
): Promise<void> {
  const entry = await prisma.foodEntry.findUnique({ where: { id: entryId } });
  if (!entry || entry.userId !== userId) throw notFound("Entry not found");
  await prisma.foodEntry.delete({ where: { id: entryId } });
}

export async function getDay(
  userId: string,
  dateIso: string,
): Promise<DailySummary> {
  const date = isoDate(dateIso);
  const [entries, profile, waterAgg] = await Promise.all([
    prisma.foodEntry.findMany({
      where: { userId, date },
      orderBy: { createdAt: "asc" },
      include: { food: true },
    }),
    prisma.profile.findUnique({ where: { userId } }),
    prisma.waterLog.aggregate({
      where: { userId, date },
      _sum: { ml: true },
    }),
  ]);

  const consumed = entries.reduce<NutritionFacts>(
    (acc, e) => ({
      calories: acc.calories + e.caloriesKcal,
      protein: acc.protein + e.proteinG,
      fat: acc.fat + e.fatG,
      carbs: acc.carbs + e.carbsG,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 },
  );

  return {
    date: dateIso,
    consumed,
    target: {
      calories: profile?.dailyCalorieTarget ?? 2000,
      protein: profile?.proteinTargetG ?? 100,
      fat: profile?.fatTargetG ?? 70,
      carbs: profile?.carbsTargetG ?? 220,
    },
    waterMl: waterAgg._sum.ml ?? 0,
    waterTargetMl: profile?.waterTargetMl ?? 2500,
    entries: entries.map(toEntry),
  };
}

export async function getRange(
  userId: string,
  fromIso: string,
  toIsoStr: string,
) {
  const from = isoDate(fromIso);
  const to = isoDate(toIsoStr);
  const entries = await prisma.foodEntry.groupBy({
    by: ["date"],
    where: { userId, date: { gte: from, lte: to } },
    _sum: { caloriesKcal: true, proteinG: true, fatG: true, carbsG: true },
  });

  return entries.map((row) => ({
    date: toIsoDate(row.date),
    calories: row._sum.caloriesKcal ?? 0,
    protein: row._sum.proteinG ?? 0,
    fat: row._sum.fatG ?? 0,
    carbs: row._sum.carbsG ?? 0,
  }));
}

export { toEntry };
