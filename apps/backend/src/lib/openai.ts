import OpenAI from "openai";
import { config } from "../config.js";
import { logger } from "../logger.js";
import type { DetectedFood } from "@nutritrack/shared";

const client = config.ai.openaiApiKey
  ? new OpenAI({ apiKey: config.ai.openaiApiKey })
  : null;

export function isAIConfigured(): boolean {
  return Boolean(client);
}

const VISION_SYSTEM_PROMPT = `Ти — нутриціолог, що аналізує фотографії їжі для застосунку NutriTrack AI.
Поверни ТІЛЬКИ валідний JSON наступного формату (без markdown, без коментарів):
{
  "foods": [
    {
      "name": "Українська назва страви",
      "estimated_grams": 150,
      "confidence": 0.82,
      "nutrition_per_100g": {
        "calories": 250,
        "protein": 12,
        "fat": 8,
        "carbs": 30
      },
      "ingredients": ["опційний", "список"]
    }
  ]
}
Якщо на фото немає їжі — поверни { "foods": [] }.
Оцінюй вагу за тарілкою, столовими приборами, руками та іншими орієнтирами.`;

/**
 * Use OpenAI vision to detect foods on a photo. Each item includes an
 * estimated portion size in grams + per-100g nutrition; the caller scales
 * them to the actual portion.
 */
export async function detectFoodsInImage(
  imageBuffer: Buffer,
  mimeType: string,
): Promise<DetectedFood[]> {
  if (!client) {
    logger.info("OpenAI not configured, returning heuristic fallback");
    return fallbackDetection();
  }

  try {
    const base64 = imageBuffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const resp = await client.chat.completions.create({
      model: config.ai.openaiVisionModel,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: VISION_SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: "Що зображено на фото? Поверни JSON." },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
    });

    const text = resp.choices[0]?.message?.content ?? "{}";
    return parseDetections(text);
  } catch (err) {
    logger.error({ err }, "OpenAI vision call failed");
    return fallbackDetection();
  }
}

/**
 * Run the assistant chat — used for AI nutrition advice.
 */
export async function chatComplete(
  messages: { role: "user" | "assistant" | "system"; content: string }[],
): Promise<string> {
  if (!client) {
    return fallbackChat(messages);
  }
  try {
    const resp = await client.chat.completions.create({
      model: config.ai.openaiChatModel,
      messages,
      temperature: 0.4,
    });
    return resp.choices[0]?.message?.content ?? "";
  } catch (err) {
    logger.error({ err }, "OpenAI chat call failed");
    return fallbackChat(messages);
  }
}

/**
 * OCR a nutrition label using GPT-4o vision (returns raw extracted text).
 * For production you can swap for Tesseract or Google ML Kit.
 */
export async function ocrLabel(
  imageBuffer: Buffer,
  mimeType: string,
): Promise<string> {
  if (!client) return "";
  try {
    const base64 = imageBuffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;
    const resp = await client.chat.completions.create({
      model: config.ai.openaiVisionModel,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text:
                "Витягни весь текст з етикетки. Поверни саме текст, без пояснень.",
            },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
    });
    return resp.choices[0]?.message?.content ?? "";
  } catch (err) {
    logger.error({ err }, "OpenAI OCR call failed");
    return "";
  }
}

function parseDetections(text: string): DetectedFood[] {
  try {
    const parsed = JSON.parse(text);
    const items = Array.isArray(parsed?.foods) ? parsed.foods : [];
    return items
      .map((raw: any): DetectedFood | null => {
        if (!raw || typeof raw.name !== "string") return null;
        const grams = Number(raw.estimated_grams) || 100;
        const per100 = raw.nutrition_per_100g ?? {};
        const cal = Number(per100.calories) || 0;
        const protein = Number(per100.protein) || 0;
        const fat = Number(per100.fat) || 0;
        const carbs = Number(per100.carbs) || 0;
        const factor = grams / 100;
        return {
          name: raw.name,
          estimatedGrams: grams,
          confidence: clamp(Number(raw.confidence ?? 0.7), 0, 1),
          ingredients: Array.isArray(raw.ingredients) ? raw.ingredients : [],
          nutrition: {
            calories: Math.round(cal * factor),
            protein: round1(protein * factor),
            fat: round1(fat * factor),
            carbs: round1(carbs * factor),
          },
        };
      })
      .filter(Boolean) as DetectedFood[];
  } catch (err) {
    logger.warn({ err, text }, "Failed to parse AI detection JSON");
    return [];
  }
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function fallbackDetection(): DetectedFood[] {
  return [
    {
      name: "Невідома страва",
      estimatedGrams: 200,
      confidence: 0.3,
      nutrition: { calories: 350, protein: 15, fat: 12, carbs: 45 },
      ingredients: [],
    },
  ];
}

function fallbackChat(
  messages: { role: string; content: string }[],
): string {
  const last = messages[messages.length - 1]?.content ?? "";
  return [
    "AI асистент зараз працює в офлайн-режимі (немає OPENAI_API_KEY).",
    "Загальні рекомендації:",
    "• Прагніть споживати 1.6–2.2 г білка на кг ваги.",
    "• Тримайте дефіцит/профіцит ±10–20% від норми калорій.",
    "• Пийте мінімум 30 мл води на кг ваги.",
    last ? `Ваше питання: «${last.slice(0, 200)}»` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
