import { prisma } from "../prisma.js";
import { detectFoodsInImage, ocrLabel } from "../lib/openai.js";
import { storeImage } from "../lib/storage.js";
import type { DetectedFood } from "@nutritrack/shared";

export interface AnalyzePhotoResult {
  imageUrl: string;
  detections: (DetectedFood & { foodId: string })[];
}

/**
 * Analyse a food photo: detect dishes, estimate portions, persist a Food
 * record per dish so it can be added to the diary without a second round
 * trip. Image is stored via storage adapter.
 */
export async function analyzeFoodPhoto(
  imageBuffer: Buffer,
  contentType: string,
  filename: string,
): Promise<AnalyzePhotoResult> {
  const stored = await storeImage(imageBuffer, filename, contentType);
  const detections = await detectFoodsInImage(imageBuffer, contentType);

  const withFoods = await Promise.all(
    detections.map(async (det) => {
      const grams = Math.max(1, det.estimatedGrams || 100);
      const factor = 100 / grams;
      const per100 = {
        calories: Math.round(det.nutrition.calories * factor),
        protein: round1(det.nutrition.protein * factor),
        fat: round1(det.nutrition.fat * factor),
        carbs: round1(det.nutrition.carbs * factor),
      };
      const food = await prisma.food.create({
        data: {
          name: det.name,
          source: "ai",
          servingSizeG: grams,
          caloriesPer100g: per100.calories,
          proteinPer100g: per100.protein,
          fatPer100g: per100.fat,
          carbsPer100g: per100.carbs,
          imageUrl: stored.url,
          ingredients: det.ingredients?.join(", "),
        },
      });
      return { ...det, foodId: food.id };
    }),
  );

  return { imageUrl: stored.url, detections: withFoods };
}

export async function ocrNutritionLabel(
  imageBuffer: Buffer,
  contentType: string,
): Promise<{ rawText: string }> {
  const text = await ocrLabel(imageBuffer, contentType);
  return { rawText: text };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
