import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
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

export function WeightScreen(): JSX.Element {
  const t = useT();
  const qc = useQueryClient();
  const [weight, setWeight] = useState(80);

  const list = useQuery({ queryKey: ["weight"], queryFn: () => api.weight() });

  const add = useMutation({
    mutationFn: () => api.addWeight({ weightKg: weight }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["weight"] }),
  });

  const data = (list.data?.logs ?? []).map((l) => ({
    date: l.date.slice(5),
    weight: l.weightKg,
  }));

  return (
    <div className="space-y-4">
      <div className="card flex items-end gap-3">
        <div className="flex-1">
          <label className="label">{t("weight.title")} (кг)</label>
          <input
            className="input"
            type="number"
            step={0.1}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
          />
        </div>
        <button
          type="button"
          className="btn-primary"
          disabled={add.isPending}
          onClick={() => add.mutate()}
        >
          {t("common.add")}
        </button>
      </div>

      <div className="card">
        <div className="font-semibold mb-2">{t("analytics.weight_progress")}</div>
        <div className="h-56">
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} />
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
        {list.data?.forecast.in7d && (
          <div className="text-xs text-slate-500 mt-2">
            7 днів: {list.data.forecast.in7d} кг • 30 днів:{" "}
            {list.data.forecast.in30d ?? "—"} кг
          </div>
        )}
      </div>
    </div>
  );
}
