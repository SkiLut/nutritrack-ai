import { describe, it, expect } from "vitest";
import {
  bmi,
  bmiCategory,
  bmr,
  dailyCalorieTarget,
  defaultMacroTargets,
  emptyNutrition,
  nutritionForGrams,
  recommendedWaterMl,
  sumNutrition,
} from "@nutritrack/shared";

describe("nutrition helpers", () => {
  it("computes Mifflin-St Jeor BMR for males and females", () => {
    const male = bmr({ sex: "male", weightKg: 80, heightCm: 180, age: 30 });
    const female = bmr({ sex: "female", weightKg: 65, heightCm: 168, age: 28 });
    expect(male).toBeCloseTo(10 * 80 + 6.25 * 180 - 5 * 30 + 5, 1);
    expect(female).toBeCloseTo(10 * 65 + 6.25 * 168 - 5 * 28 - 161, 1);
  });

  it("clamps daily calorie target to a sane minimum", () => {
    const target = dailyCalorieTarget({
      sex: "female",
      weightKg: 45,
      heightCm: 150,
      age: 30,
      activityLevel: "sedentary",
      goal: "lose",
    });
    expect(target).toBeGreaterThanOrEqual(1200);
  });

  it("scales per-100g nutrition to requested grams", () => {
    const facts = nutritionForGrams(
      { calories: 200, protein: 20, fat: 10, carbs: 30 },
      150,
    );
    expect(facts.calories).toBe(300);
    expect(facts.protein).toBe(30);
    expect(facts.fat).toBe(15);
    expect(facts.carbs).toBe(45);
  });

  it("classifies BMI categories", () => {
    expect(bmiCategory(17)).toBe("underweight");
    expect(bmiCategory(22)).toBe("normal");
    expect(bmiCategory(27)).toBe("overweight");
    expect(bmiCategory(33)).toBe("obese");
  });

  it("computes default macro split that approximates total calories", () => {
    const macros = defaultMacroTargets(2000);
    const reconstructed =
      macros.protein * 4 + macros.fat * 9 + macros.carbs * 4;
    expect(Math.abs(reconstructed - 2000)).toBeLessThan(20);
  });

  it("sums multiple nutrition records", () => {
    const a = { calories: 100, protein: 10, fat: 5, carbs: 12 };
    const b = { calories: 250, protein: 18, fat: 9, carbs: 22, fiber: 4 };
    const total = sumNutrition(a, b);
    expect(total.calories).toBe(350);
    expect(total.protein).toBe(28);
    expect(total.fiber).toBe(4);
  });

  it("emptyNutrition is zeroed", () => {
    expect(emptyNutrition()).toEqual({
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
    });
  });

  it("recommended water clamps between 1500 and 4000 ml", () => {
    expect(recommendedWaterMl(40)).toBeGreaterThanOrEqual(1500);
    expect(recommendedWaterMl(150)).toBeLessThanOrEqual(4000);
  });

  it("BMI handles zero height defensively", () => {
    expect(bmi({ weightKg: 70, heightCm: 0 })).toBe(0);
  });
});
