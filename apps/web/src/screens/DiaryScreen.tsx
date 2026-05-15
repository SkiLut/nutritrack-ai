import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";
import type { FoodEntry, MealType, FoodItem } from "@nutritrack/shared";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export function DiaryScreen(): JSX.Element {
  const t = useT();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState("");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState(150);
  const [mealType, setMealType] = useState<MealType>("breakfast");

  const day = useQuery({
    queryKey: ["day", date],
    queryFn: () => api.getDay(date),
  });
  const foods = useQuery({
    queryKey: ["foods", search],
    queryFn: () => api.searchFoods(search),
    enabled: search.length >= 2,
  });

  const addEntry = useMutation({
    mutationFn: (input: {
      foodId: string;
      grams: number;
      mealType: MealType;
    }) => api.addEntry({ ...input, date }),
    onSuccess: () => {
      setSelectedFood(null);
      queryClient.invalidateQueries({ queryKey: ["day"] });
    },
  });

  const deleteEntry = useMutation({
    mutationFn: (id: string) => api.deleteEntry(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["day", date] }),
  });

  return (
    <div className="space-y-4">
      <div className="card">
        <label className="label">Дата</label>
        <input
          className="input"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {MEAL_TYPES.map((meal) => {
        const entries =
          day.data?.entries.filter((e) => e.mealType === meal) ?? [];
        return (
          <div key={meal} className="card">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold capitalize">{t(`diary.${meal}`)}</div>
              <button
                type="button"
                className="btn-secondary text-xs px-3 py-1.5"
                onClick={() => {
                  setMealType(meal);
                  setSearch(" ");
                  setSearch("");
                }}
              >
                + {t("diary.add_food")}
              </button>
            </div>
            {entries.length === 0 ? (
              <div className="text-xs text-slate-400">{t("diary.empty")}</div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {entries.map((entry) => (
                  <EntryRow
                    key={entry.id}
                    entry={entry}
                    onDelete={() => deleteEntry.mutate(entry.id)}
                  />
                ))}
              </ul>
            )}
          </div>
        );
      })}

      <div className="card">
        <div className="font-semibold mb-2">{t("diary.add_food")}</div>
        <input
          className="input mb-3"
          placeholder="Search foods…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {foods.data?.items.length ? (
          <ul className="space-y-1 max-h-60 overflow-y-auto">
            {foods.data.items.map((food) => (
              <li key={food.id}>
                <button
                  type="button"
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm flex items-center justify-between"
                  onClick={() => setSelectedFood(food)}
                >
                  <span>{food.name}</span>
                  <span className="text-xs text-slate-500">
                    {food.per100g.calories} ккал/100г
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : search.length >= 2 ? (
          <div className="text-xs text-slate-400">
            {foods.isLoading ? t("common.loading") : "Нічого не знайдено"}
          </div>
        ) : null}

        {selectedFood && (
          <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-2">
            <div className="font-medium">{selectedFood.name}</div>
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="label">Грами</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  value={grams}
                  onChange={(e) => setGrams(Number(e.target.value))}
                />
              </div>
              <div className="flex-1">
                <label className="label">Прийом їжі</label>
                <select
                  className="input"
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as MealType)}
                >
                  {MEAL_TYPES.map((m) => (
                    <option key={m} value={m}>
                      {t(`diary.${m}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="button"
              className="btn-primary w-full"
              disabled={addEntry.isPending}
              onClick={() =>
                addEntry.mutate({
                  foodId: selectedFood.id,
                  grams,
                  mealType,
                })
              }
            >
              {t("common.add")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function EntryRow({
  entry,
  onDelete,
}: {
  entry: FoodEntry;
  onDelete: () => void;
}): JSX.Element {
  return (
    <li className="py-2 flex items-center justify-between gap-3">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{entry.food.name}</div>
        <div className="text-xs text-slate-500">
          {entry.grams} г • {entry.nutrition.calories} ккал
        </div>
      </div>
      <button
        type="button"
        className="text-xs text-rose-500 hover:underline"
        onClick={onDelete}
      >
        ✕
      </button>
    </li>
  );
}
