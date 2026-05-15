import { prisma } from "../prisma.js";
import { chatComplete } from "../lib/openai.js";
import { isoDate, todayIso, toIsoDate } from "../lib/date.js";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM = `Ти — NutriTrack AI, дружній асистент з харчування.
Відповідай українською коротко (1–4 абзаци), використовуй конкретні цифри (грами, ккал, БЖУ).
Якщо доречно — давай покрокові поради.`;

export async function chat(
  userId: string,
  history: ChatMessage[],
): Promise<string> {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  const today = isoDate(todayIso());
  const todayEntries = await prisma.foodEntry.aggregate({
    where: { userId, date: today },
    _sum: { caloriesKcal: true, proteinG: true, fatG: true, carbsG: true },
  });

  const context = [
    profile
      ? `Профіль користувача: ціль=${profile.goal}, активність=${profile.activityLevel}, денна норма=${profile.dailyCalorieTarget ?? "невідомо"} ккал, БЖУ цілі=${profile.proteinTargetG ?? "?"}/${profile.fatTargetG ?? "?"}/${profile.carbsTargetG ?? "?"} г.`
      : "Профіль ще не заповнений.",
    `Сьогодні (${toIsoDate(today)}): ${Math.round(todayEntries._sum.caloriesKcal ?? 0)} ккал, Б ${Math.round(todayEntries._sum.proteinG ?? 0)}, Ж ${Math.round(todayEntries._sum.fatG ?? 0)}, В ${Math.round(todayEntries._sum.carbsG ?? 0)}.`,
  ].join(" ");

  const trimmed = history.slice(-10);
  const reply = await chatComplete([
    { role: "system", content: SYSTEM },
    { role: "system", content: context },
    ...trimmed.map((m) => ({ role: m.role, content: m.content }) as const),
  ]);
  return reply.trim();
}
