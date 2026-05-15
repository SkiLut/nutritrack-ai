import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";

function formatRange(daysBack: number): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setUTCDate(to.getUTCDate() - daysBack + 1);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export function AnalyticsScreen(): JSX.Element {
  const t = useT();
  const week = formatRange(7);
  const month = formatRange(30);

  const weekly = useQuery({
    queryKey: ["analytics", week],
    queryFn: () => api.analyticsNutrition(week.from, week.to),
  });
  const monthly = useQuery({
    queryKey: ["analytics", month],
    queryFn: () => api.analyticsNutrition(month.from, month.to),
  });
  const weight = useQuery({
    queryKey: ["weight"],
    queryFn: () => api.weight(),
  });

  const weekData = useMemo(
    () =>
      (weekly.data ?? []).map((d) => ({
        ...d,
        day: d.date.slice(5),
      })),
    [weekly.data],
  );
  const monthData = useMemo(
    () =>
      (monthly.data ?? []).map((d) => ({
        ...d,
        day: d.date.slice(5),
      })),
    [monthly.data],
  );
  const weightData = useMemo(
    () =>
      (weight.data?.logs ?? []).map((l) => ({
        date: l.date,
        weight: l.weightKg,
      })),
    [weight.data],
  );

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="font-semibold mb-2">{t("analytics.weekly")} • ккал</div>
        <div className="h-56">
          <ResponsiveContainer>
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="cal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="calories"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#cal)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="font-semibold mb-2">
          {t("analytics.monthly")} • БЖУ
        </div>
        <div className="h-56">
          <ResponsiveContainer>
            <LineChart data={monthData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="protein"
                stroke="#3b82f6"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="fat"
                stroke="#f59e0b"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="carbs"
                stroke="#a855f7"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="font-semibold mb-2">{t("analytics.weight_progress")}</div>
        <div className="h-56">
          <ResponsiveContainer>
            <LineChart data={weightData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#10b981"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {weight.data?.forecast.in7d && (
          <div className="text-xs text-slate-500 mt-2">
            Прогноз через 7 днів: {weight.data.forecast.in7d} кг
            {weight.data.forecast.in30d
              ? `, через 30 — ${weight.data.forecast.in30d} кг`
              : null}
          </div>
        )}
      </div>
    </div>
  );
}
