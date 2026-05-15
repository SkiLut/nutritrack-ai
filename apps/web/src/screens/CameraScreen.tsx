import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";
import type { MealType } from "@nutritrack/shared";

type Detection = {
  foodId: string;
  name: string;
  estimatedGrams: number;
  confidence: number;
  nutrition: { calories: number; protein: number; fat: number; carbs: number };
};

export function CameraScreen(): JSX.Element {
  const t = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [detections, setDetections] = useState<Detection[]>([]);

  const analyze = useMutation({
    mutationFn: (file: File) => api.analyzePhoto(file),
    onSuccess: (res) => {
      setDetections(res.detections);
    },
  });

  const addEntries = useMutation({
    mutationFn: async () => {
      for (const d of detections) {
        await api.addEntry({
          foodId: d.foodId,
          grams: d.estimatedGrams,
          mealType,
          source: "ai_photo",
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["day"] });
      navigate("/diary");
    },
  });

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="font-semibold">{t("home.photo_food")}</div>
        <p className="text-sm text-slate-500 mt-1">
          AI визначить страву та порцію. Завжди можна виправити вручну.
        </p>
        <div className="mt-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setPreview(URL.createObjectURL(file));
              setDetections([]);
              analyze.mutate(file);
            }}
          />
          <button
            type="button"
            className="btn-primary w-full"
            onClick={() => inputRef.current?.click()}
          >
            📷 {t("home.photo_food")}
          </button>
        </div>
      </div>

      {preview && (
        <div className="card">
          <img
            src={preview}
            alt="preview"
            className="w-full max-h-80 object-cover rounded-xl"
          />
          {analyze.isPending && (
            <div className="text-sm text-slate-500 mt-3">
              {t("ai.analyzing")}
            </div>
          )}
        </div>
      )}

      {detections.length > 0 && (
        <div className="card space-y-3 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="font-semibold">{t("ai.detected")}</div>
            <select
              className="input max-w-[160px]"
              value={mealType}
              onChange={(e) => setMealType(e.target.value as MealType)}
            >
              <option value="breakfast">{t("diary.breakfast")}</option>
              <option value="lunch">{t("diary.lunch")}</option>
              <option value="dinner">{t("diary.dinner")}</option>
              <option value="snack">{t("diary.snack")}</option>
            </select>
          </div>
          <ul className="space-y-2">
            {detections.map((d, i) => (
              <li
                key={i}
                className="rounded-xl bg-slate-50 dark:bg-slate-800/40 p-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium">{d.name}</div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                    {Math.round(d.confidence * 100)}%
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {d.estimatedGrams} г • {d.nutrition.calories} ккал • Б{" "}
                  {d.nutrition.protein} г Ж {d.nutrition.fat} г В{" "}
                  {d.nutrition.carbs} г
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    className="input flex-1"
                    type="number"
                    value={d.estimatedGrams}
                    onChange={(e) => {
                      const grams = Number(e.target.value);
                      setDetections((prev) =>
                        prev.map((p, idx) =>
                          idx === i ? { ...p, estimatedGrams: grams } : p,
                        ),
                      );
                    }}
                  />
                  <button
                    type="button"
                    className="btn-ghost text-xs"
                    onClick={() =>
                      setDetections((prev) =>
                        prev.filter((_, idx) => idx !== i),
                      )
                    }
                  >
                    {t("common.delete")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn-primary w-full"
            onClick={() => addEntries.mutate()}
            disabled={addEntries.isPending || detections.length === 0}
          >
            {t("diary.add_food")}
          </button>
        </div>
      )}
    </div>
  );
}
