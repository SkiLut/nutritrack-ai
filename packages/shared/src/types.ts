// ============================================================
// Shared domain types used by backend, mobile, and web clients.
// ============================================================

export type Sex = "male" | "female";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";
export type Goal = "lose" | "maintain" | "gain";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface UserPublic {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  locale: string;
  theme: "light" | "dark" | "system";
  createdAt: string;
}

export interface UserProfile {
  age: number | null;
  sex: Sex | null;
  heightCm: number | null;
  weightKg: number | null;
  activityLevel: ActivityLevel;
  goal: Goal;
  dailyCalorieTarget: number | null;
  proteinTargetG: number | null;
  fatTargetG: number | null;
  carbsTargetG: number | null;
  waterTargetMl: number;
}

export interface NutritionFacts {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string | null;
  barcode?: string | null;
  source: "user" | "openfoodfacts" | "usda" | "ai";
  servingSizeG: number;
  per100g: NutritionFacts;
  imageUrl?: string | null;
}

export interface DetectedFood {
  /** Localised food name. */
  name: string;
  /** Estimated portion size in grams. */
  estimatedGrams: number;
  /** AI confidence in 0..1 range. */
  confidence: number;
  /** Nutrition for the detected portion. */
  nutrition: NutritionFacts;
  /** Optional bounding box, normalised 0..1. */
  bbox?: { x: number; y: number; width: number; height: number };
  /** Free-form ingredient list. */
  ingredients?: string[];
}

export interface FoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  food: FoodItem;
  grams: number;
  nutrition: NutritionFacts;
  source: "manual" | "barcode" | "ai_photo" | "ocr";
  createdAt: string;
}

export interface WeightLog {
  id: string;
  date: string;
  weightKg: number;
  note?: string | null;
}

export interface WaterLog {
  id: string;
  date: string;
  ml: number;
}

export interface DailySummary {
  date: string;
  consumed: NutritionFacts;
  target: NutritionFacts;
  waterMl: number;
  waterTargetMl: number;
  entries: FoodEntry[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: UserPublic;
  profile: UserProfile;
  tokens: AuthTokens;
}

export interface ApiError {
  error: string;
  code?: string;
  details?: unknown;
}
