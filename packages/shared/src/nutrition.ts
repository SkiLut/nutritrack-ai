import type {
  ActivityLevel,
  Goal,
  NutritionFacts,
  Sex,
} from "./types.js";

/**
 * Mifflin-St Jeor basal metabolic rate (kcal/day).
 */
export function bmr({
  sex,
  weightKg,
  heightCm,
  age,
}: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
}): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_DELTA: Record<Goal, number> = {
  lose: -500,
  maintain: 0,
  gain: 350,
};

/**
 * Total Daily Energy Expenditure adjusted for user's goal.
 */
export function dailyCalorieTarget(params: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}): number {
  const tdee = bmr(params) * ACTIVITY_FACTOR[params.activityLevel];
  return Math.max(1200, Math.round(tdee + GOAL_DELTA[params.goal]));
}

/**
 * Default macronutrient split (in grams) for a given calorie target.
 * Protein 30%, Fat 30%, Carbs 40%.
 */
export function defaultMacroTargets(calories: number): {
  protein: number;
  fat: number;
  carbs: number;
} {
  return {
    protein: Math.round((calories * 0.3) / 4),
    fat: Math.round((calories * 0.3) / 9),
    carbs: Math.round((calories * 0.4) / 4),
  };
}

/**
 * Body Mass Index in kg/m^2.
 */
export function bmi({
  weightKg,
  heightCm,
}: {
  weightKg: number;
  heightCm: number;
}): number {
  if (heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function bmiCategory(value: number):
  | "underweight"
  | "normal"
  | "overweight"
  | "obese" {
  if (value < 18.5) return "underweight";
  if (value < 25) return "normal";
  if (value < 30) return "overweight";
  return "obese";
}

/**
 * Scale per-100g nutrition facts to an arbitrary portion in grams.
 */
export function nutritionForGrams(
  per100g: NutritionFacts,
  grams: number,
): NutritionFacts {
  const factor = grams / 100;
  const round = (n: number | undefined) =>
    n === undefined ? undefined : Math.round(n * factor * 10) / 10;
  return {
    calories: Math.round(per100g.calories * factor),
    protein: round(per100g.protein) ?? 0,
    fat: round(per100g.fat) ?? 0,
    carbs: round(per100g.carbs) ?? 0,
    fiber: round(per100g.fiber),
    sugar: round(per100g.sugar),
    sodium: round(per100g.sodium),
  };
}

export function emptyNutrition(): NutritionFacts {
  return { calories: 0, protein: 0, fat: 0, carbs: 0 };
}

export function sumNutrition(
  a: NutritionFacts,
  b: NutritionFacts,
): NutritionFacts {
  return {
    calories: a.calories + b.calories,
    protein: a.protein + b.protein,
    fat: a.fat + b.fat,
    carbs: a.carbs + b.carbs,
    fiber: (a.fiber ?? 0) + (b.fiber ?? 0),
    sugar: (a.sugar ?? 0) + (b.sugar ?? 0),
    sodium: (a.sodium ?? 0) + (b.sodium ?? 0),
  };
}

/**
 * Recommended daily water intake in millilitres.
 * Approximation: 35 ml * body weight (kg), clamped between 1500 and 4000.
 */
export function recommendedWaterMl(weightKg: number): number {
  return Math.max(1500, Math.min(4000, Math.round(weightKg * 35)));
}
