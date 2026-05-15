import { prisma } from "../prisma.js";
import { isoDate, toIsoDate, todayIso } from "../lib/date.js";

export interface AnalyticsRange {
  from: string;
  to: string;
}

export async function getNutritionSeries(
  userId: string,
  range: AnalyticsRange,
) {
  const from = isoDate(range.from);
  const to = isoDate(range.to);
  const rows = await prisma.foodEntry.groupBy({
    by: ["date"],
    where: { userId, date: { gte: from, lte: to } },
    _sum: {
      caloriesKcal: true,
      proteinG: true,
      fatG: true,
      carbsG: true,
    },
  });
  return rows
    .map((r) => ({
      date: toIsoDate(r.date),
      calories: Math.round(r._sum.caloriesKcal ?? 0),
      protein: Math.round(r._sum.proteinG ?? 0),
      fat: Math.round(r._sum.fatG ?? 0),
      carbs: Math.round(r._sum.carbsG ?? 0),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getRecommendations(userId: string) {
  const from = new Date();
  from.setUTCDate(from.getUTCDate() - 6);
  const series = await getNutritionSeries(userId, {
    from: toIsoDate(from),
    to: todayIso(),
  });
  const profile = await prisma.profile.findUnique({ where: { userId } });

  if (series.length === 0) {
    return {
      summary: "Поки що недостатньо даних — почніть логувати їжу.",
      tips: [
        "Сфотографуйте сніданок щоб додати першу їжу.",
        "Заповніть профіль для розрахунку денної норми.",
      ],
    };
  }

  const avg = series.reduce(
    (acc, r) => ({
      calories: acc.calories + r.calories,
      protein: acc.protein + r.protein,
      fat: acc.fat + r.fat,
      carbs: acc.carbs + r.carbs,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 },
  );
  const n = series.length;
  const avgCal = Math.round(avg.calories / n);
  const avgPro = Math.round(avg.protein / n);
  const avgFat = Math.round(avg.fat / n);
  const avgCarb = Math.round(avg.carbs / n);

  const tips: string[] = [];
  const target = profile?.dailyCalorieTarget ?? 2000;
  if (avgCal < target - 250) tips.push("Ви недоїдаєте — додайте корисні жири та білки.");
  else if (avgCal > target + 250) tips.push("Перевищення калорій — спробуйте зменшити вуглеводи.");
  else tips.push("Калорійність у нормі — так тримати!");

  const proteinTarget = profile?.proteinTargetG ?? 100;
  if (avgPro < proteinTarget * 0.8) tips.push("Збільшіть білок: курка, риба, бобові.");
  if (avgFat > (profile?.fatTargetG ?? 80) * 1.2) tips.push("Багато жиру — обмежте смажене та фастфуд.");
  if (avgCarb > (profile?.carbsTargetG ?? 250) * 1.2)
    tips.push("Багато вуглеводів — додайте овочів замість солодкого.");

  return {
    summary: `За останні ${n} днів: ${avgCal} ккал/день, Б ${avgPro} г, Ж ${avgFat} г, В ${avgCarb} г.`,
    tips,
  };
}
