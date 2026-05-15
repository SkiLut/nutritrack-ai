interface CircularProgressProps {
  value: number;
  max: number;
  label: string;
  unit?: string;
  size?: number;
  stroke?: number;
}

export function CircularProgress({
  value,
  max,
  label,
  unit = "ккал",
  size = 180,
  stroke = 14,
}: CircularProgressProps): JSX.Element {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const safeMax = max <= 0 ? 1 : max;
  const pct = Math.max(0, Math.min(1, value / safeMax));
  const offset = c * (1 - pct);
  const left = Math.max(0, Math.round(max - value));

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${value} / ${max} ${unit}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="transparent"
          stroke="rgb(226 232 240)"
          strokeWidth={stroke}
          className="dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="transparent"
          stroke="rgb(16 185 129)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 360ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-3xl font-bold tracking-tight">{Math.round(value)}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">/ {max}</div>
        <div className="mt-1 text-[11px] uppercase tracking-wider text-slate-400">
          {label}
        </div>
        <div className="mt-1 text-xs text-brand-600 dark:text-brand-400 font-medium">
          {left} {unit}
        </div>
      </div>
    </div>
  );
}
