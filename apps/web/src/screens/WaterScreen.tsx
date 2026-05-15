import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";

const PRESETS = [150, 250, 350, 500];

export function WaterScreen(): JSX.Element {
  const t = useT();
  const qc = useQueryClient();
  const today = useQuery({
    queryKey: ["water-today"],
    queryFn: () => api.waterToday(),
  });
  const day = useQuery({ queryKey: ["day"], queryFn: () => api.getDay() });

  const add = useMutation({
    mutationFn: (ml: number) => api.addWater({ ml }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["water-today"] });
      qc.invalidateQueries({ queryKey: ["day"] });
    },
  });

  const target = day.data?.waterTargetMl ?? 2500;
  const total = today.data?.totalMl ?? 0;
  const pct = Math.min(100, Math.round((total / target) * 100));

  return (
    <div className="space-y-4">
      <div className="card text-center">
        <div className="text-6xl">💧</div>
        <div className="text-3xl font-bold mt-2">{total} мл</div>
        <div className="text-sm text-slate-500">з {target} мл ({pct}%)</div>
        <div className="mt-3 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-sky-400 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="card grid grid-cols-2 gap-2">
        {PRESETS.map((ml) => (
          <button
            key={ml}
            type="button"
            className="btn-secondary"
            disabled={add.isPending}
            onClick={() => add.mutate(ml)}
          >
            + {ml} мл
          </button>
        ))}
      </div>
    </div>
  );
}
