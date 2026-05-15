import { prisma } from "../prisma.js";
import { isoDate, todayIso, toIsoDate } from "../lib/date.js";
import { notFound } from "../lib/errors.js";
import type { WeightLog } from "@nutritrack/shared";

function toLog(row: any): WeightLog {
  return {
    id: row.id,
    date: toIsoDate(row.date),
    weightKg: row.weightKg,
    note: row.note,
  };
}

export async function listWeight(userId: string): Promise<WeightLog[]> {
  const rows = await prisma.weightLog.findMany({
    where: { userId },
    orderBy: { date: "asc" },
  });
  return rows.map(toLog);
}

export async function addWeight(
  userId: string,
  input: { date?: string; weightKg: number; note?: string },
): Promise<WeightLog> {
  const date = isoDate(input.date ?? todayIso());
  const log = await prisma.weightLog.upsert({
    where: { userId_date: { userId, date } },
    create: {
      userId,
      date,
      weightKg: input.weightKg,
      note: input.note,
    },
    update: { weightKg: input.weightKg, note: input.note },
  });

  // keep profile.weightKg in sync with latest entry
  const latest = await prisma.weightLog.findFirst({
    where: { userId },
    orderBy: { date: "desc" },
  });
  if (latest) {
    await prisma.profile.update({
      where: { userId },
      data: { weightKg: latest.weightKg },
    });
  }
  return toLog(log);
}

export async function deleteWeight(userId: string, id: string): Promise<void> {
  const row = await prisma.weightLog.findUnique({ where: { id } });
  if (!row || row.userId !== userId) throw notFound("Weight log not found");
  await prisma.weightLog.delete({ where: { id } });
}

/**
 * Forecast future weight using a simple linear regression on logged data.
 * Returns expected weight `daysAhead` days from the last entry.
 */
export function forecast(
  rows: WeightLog[],
  daysAhead: number,
): number | null {
  if (rows.length < 2) return null;
  const xs = rows.map((r) => new Date(r.date).getTime() / 86_400_000);
  const ys = rows.map((r) => r.weightKg);
  const n = xs.length;
  const sumX = xs.reduce((a, b) => a + b, 0);
  const sumY = ys.reduce((a, b) => a + b, 0);
  const sumXY = xs.reduce((acc, x, i) => acc + x * (ys[i] ?? 0), 0);
  const sumXX = xs.reduce((acc, x) => acc + x * x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX || 1);
  const intercept = (sumY - slope * sumX) / n;
  const lastX = xs[xs.length - 1] ?? 0;
  return Math.round((slope * (lastX + daysAhead) + intercept) * 10) / 10;
}
