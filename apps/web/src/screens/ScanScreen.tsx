import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";
import type { FoodItem, MealType } from "@nutritrack/shared";

export function ScanScreen(): JSX.Element {
  const t = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [code, setCode] = useState("");
  const [food, setFood] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState(100);
  const [mealType, setMealType] = useState<MealType>("snack");

  const scan = useMutation({
    mutationFn: (c: string) => api.scanBarcode(c),
    onSuccess: (f) => {
      setFood(f);
      setGrams(f.servingSizeG ?? 100);
    },
    onError: () => setFood(null),
  });

  const addEntry = useMutation({
    mutationFn: () =>
      api.addEntry({
        foodId: food!.id,
        grams,
        mealType,
        source: "barcode",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["day"] });
      navigate("/diary");
    },
  });

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="font-semibold">{t("scan.title")}</div>
        <p className="text-sm text-slate-500 mt-1">{t("scan.hint")}</p>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            scan.mutate(code.trim());
          }}
        >
          <input
            className="input"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="3017620422003"
          />
          <button className="btn-primary" type="submit" disabled={!code}>
            {t("common.continue")}
          </button>
        </form>
        {scan.isError && (
          <div className="text-xs text-rose-500 mt-2">
            {(scan.error as any)?.message ?? t("common.error")}
          </div>
        )}
      </div>

      {food && (
        <div className="card space-y-3 animate-slide-up">
          <div className="flex items-center gap-3">
            {food.imageUrl && (
              <img
                src={food.imageUrl}
                alt={food.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            )}
            <div>
              <div className="font-medium">{food.name}</div>
              <div className="text-xs text-slate-500">
                {food.brand ?? ""} • {food.per100g.calories} ккал / 100 г
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Грами</label>
              <input
                className="input"
                type="number"
                value={grams}
                onChange={(e) => setGrams(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="label">Прийом</label>
              <select
                className="input"
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
              >
                <option value="breakfast">{t("diary.breakfast")}</option>
                <option value="lunch">{t("diary.lunch")}</option>
                <option value="dinner">{t("diary.dinner")}</option>
                <option value="snack">{t("diary.snack")}</option>
              </select>
            </div>
          </div>
          <button
            className="btn-primary w-full"
            type="button"
            onClick={() => addEntry.mutate()}
            disabled={addEntry.isPending}
          >
            {t("diary.add_food")}
          </button>
        </div>
      )}
    </div>
  );
}
