import {
  bmi,
  bmiCategory,
  dailyCalorieTarget,
  defaultMacroTargets,
  recommendedWaterMl,
} from "@nutritrack/shared";
import type {
  ActivityLevel,
  Goal,
  Sex,
  UserProfile,
} from "@nutritrack/shared";
import { prisma } from "../prisma.js";
import { notFound } from "../lib/errors.js";
import { toProfile, toPublicUser } from "./auth.service.js";

export interface UpdateProfileInput {
  name?: string;
  locale?: string;
  theme?: "light" | "dark" | "system";
  age?: number;
  sex?: Sex;
  heightCm?: number;
  weightKg?: number;
  activityLevel?: ActivityLevel;
  goal?: Goal;
  waterTargetMl?: number;
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });
  if (!user) throw notFound("User not found");
  return {
    user: toPublicUser(user),
    profile: toProfile(user.profile),
    derived: deriveStats(toProfile(user.profile)),
  };
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });
  if (!user) throw notFound("User not found");

  await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      locale: input.locale,
      theme: input.theme,
    },
  });

  const merged = {
    age: input.age ?? user.profile?.age ?? null,
    sex: input.sex ?? user.profile?.sex ?? null,
    heightCm: input.heightCm ?? user.profile?.heightCm ?? null,
    weightKg: input.weightKg ?? user.profile?.weightKg ?? null,
    activityLevel:
      input.activityLevel ??
      (user.profile?.activityLevel as ActivityLevel | undefined) ??
      "moderate",
    goal: input.goal ?? (user.profile?.goal as Goal | undefined) ?? "maintain",
  };

  let calorieTarget: number | null = null;
  let macros: { protein: number; fat: number; carbs: number } | null = null;
  if (
    merged.age &&
    merged.sex &&
    merged.heightCm &&
    merged.weightKg
  ) {
    calorieTarget = dailyCalorieTarget({
      age: merged.age,
      sex: merged.sex,
      heightCm: merged.heightCm,
      weightKg: merged.weightKg,
      activityLevel: merged.activityLevel,
      goal: merged.goal,
    });
    macros = defaultMacroTargets(calorieTarget);
  }

  await prisma.profile.upsert({
    where: { userId },
    create: {
      userId,
      ...merged,
      dailyCalorieTarget: calorieTarget ?? undefined,
      proteinTargetG: macros?.protein ?? undefined,
      fatTargetG: macros?.fat ?? undefined,
      carbsTargetG: macros?.carbs ?? undefined,
      waterTargetMl:
        input.waterTargetMl ??
        (merged.weightKg ? recommendedWaterMl(merged.weightKg) : 2500),
    },
    update: {
      ...merged,
      dailyCalorieTarget: calorieTarget ?? undefined,
      proteinTargetG: macros?.protein ?? undefined,
      fatTargetG: macros?.fat ?? undefined,
      carbsTargetG: macros?.carbs ?? undefined,
      waterTargetMl:
        input.waterTargetMl ??
        (merged.weightKg
          ? recommendedWaterMl(merged.weightKg)
          : user.profile?.waterTargetMl ?? 2500),
    },
  });

  return getProfile(userId);
}

export function deriveStats(profile: UserProfile) {
  const hasBmi =
    profile.heightCm && profile.weightKg
      ? bmi({ heightCm: profile.heightCm, weightKg: profile.weightKg })
      : null;
  return {
    bmi: hasBmi ? Math.round(hasBmi * 10) / 10 : null,
    bmiCategory: hasBmi ? bmiCategory(hasBmi) : null,
  };
}
