import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";
import { CircularProgress } from "../components/CircularProgress.js";
import { MacroBar } from "../components/MacroBar.js";

export function DashboardScreen(): JSX.Element {
  const t = useT();
  const day = useQuery({ queryKey: ["day"], queryFn: () => api.getDay() });
  const recs = useQuery({
    queryKey: ["recs"],
    queryFn: () => api.recommendations(),
  });

  const target = day.data?.target ?? {
    calories: 2000,
    protein: 100,
    fat: 70,
    carbs: 220,
  };
  const consumed = day.data?.consumed ?? {
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
  };

  return (
    <div className="space-y-6">
      <div className="card animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500">
              {t("home.today")}
            </div>
            <div className="text-lg font-semibold">
              {new Date().toLocaleDateString("uk-UA", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <CircularProgress
            value={consumed.calories}
            max={target.calories}
            label={t("home.calories_left")}
          />
          <div className="flex-1 w-full space-y-3">
            <MacroBar
              label={t("home.protein")}
              value={consumed.protein}
              target={target.protein}
              color="#3b82f6"
            />
            <MacroBar
              label={t("home.fat")}
              value={consumed.fat}
              target={target.fat}
              color="#f59e0b"
            />
            <MacroBar
              label={t("home.carbs")}
              value={consumed.carbs}
              target={target.carbs}
              color="#a855f7"
            />
            <MacroBar
              label={t("home.water")}
              value={day.data?.waterMl ?? 0}
              target={day.data?.waterTargetMl ?? 2500}
              color="#0ea5e9"
              unit="мл"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/camera"
          className="card hover:-translate-y-0.5 hover:shadow-md transition flex flex-col items-center justify-center py-6"
        >
          <div className="text-3xl mb-1">📷</div>
          <div className="font-medium text-center">{t("home.photo_food")}</div>
        </Link>
        <Link
          to="/scan"
          className="card hover:-translate-y-0.5 hover:shadow-md transition flex flex-col items-center justify-center py-6"
        >
          <div className="text-3xl mb-1">🛒</div>
          <div className="font-medium text-center">{t("home.scan_barcode")}</div>
        </Link>
        <Link
          to="/water"
          className="card hover:-translate-y-0.5 hover:shadow-md transition flex flex-col items-center justify-center py-6"
        >
          <div className="text-3xl mb-1">💧</div>
          <div className="font-medium text-center">{t("water.title")}</div>
        </Link>
        <Link
          to="/weight"
          className="card hover:-translate-y-0.5 hover:shadow-md transition flex flex-col items-center justify-center py-6"
        >
          <div className="text-3xl mb-1">⚖️</div>
          <div className="font-medium text-center">{t("weight.title")}</div>
        </Link>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold">{t("home.recommendations")}</div>
          <Link
            to="/chat"
            className="text-xs text-brand-600 dark:text-brand-400"
          >
            {t("chat.title")} →
          </Link>
        </div>
        {recs.isLoading ? (
          <div className="text-sm text-slate-500">{t("common.loading")}</div>
        ) : (
          <div className="space-y-2 text-sm">
            <div className="text-slate-700 dark:text-slate-200">
              {recs.data?.summary}
            </div>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300">
              {recs.data?.tips.map((tip, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-brand-500">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
