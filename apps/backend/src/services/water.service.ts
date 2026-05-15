import { prisma } from "../prisma.js";
import { isoDate, todayIso, toIsoDate } from "../lib/date.js";
import { notFound } from "../lib/errors.js";
import type { WaterLog } from "@nutritrack/shared";

function toLog(row: any): WaterLog {
  return { id: row.id, date: toIsoDate(row.date), ml: row.ml };
}

export async function addWater(
  userId: string,
  input: { date?: string; ml: number },
): Promise<WaterLog> {
  const date = isoDate(input.date ?? todayIso());
  const row = await prisma.waterLog.create({
    data: { userId, date, ml: input.ml },
  });
  return toLog(row);
}

export async function deleteWater(userId: string, id: string): Promise<void> {
  const row = await prisma.waterLog.findUnique({ where: { id } });
  if (!row || row.userId !== userId) throw notFound("Water log not found");
  await prisma.waterLog.delete({ where: { id } });
}

export async function todayTotal(userId: string): Promise<number> {
  const date = isoDate(todayIso());
  const agg = await prisma.waterLog.aggregate({
    where: { userId, date },
    _sum: { ml: true },
  });
  return agg._sum.ml ?? 0;
}

export async function rangeSeries(
  userId: string,
  fromIso: string,
  toIsoStr: string,
) {
  const from = isoDate(fromIso);
  const to = isoDate(toIsoStr);
  const rows = await prisma.waterLog.groupBy({
    by: ["date"],
    where: { userId, date: { gte: from, lte: to } },
    _sum: { ml: true },
  });
  return rows.map((r) => ({ date: toIsoDate(r.date), ml: r._sum.ml ?? 0 }));
}
