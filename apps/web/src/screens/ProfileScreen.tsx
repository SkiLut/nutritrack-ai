import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";
import type {
  ActivityLevel,
  Goal,
  Sex,
} from "@nutritrack/shared";

export function ProfileScreen(): JSX.Element {
  const t = useT();
  const qc = useQueryClient();
  const profile = useQuery({
    queryKey: ["profile"],
    queryFn: () => api.getProfile(),
  });
  const [form, setForm] = useState({
    age: 30,
    sex: "male" as Sex,
    heightCm: 178,
    weightKg: 80,
    activityLevel: "moderate" as ActivityLevel,
    goal: "maintain" as Goal,
  });

  useEffect(() => {
    if (profile.data) {
      setForm({
        age: profile.data.profile.age ?? 30,
        sex: profile.data.profile.sex ?? "male",
        heightCm: profile.data.profile.heightCm ?? 178,
        weightKg: profile.data.profile.weightKg ?? 80,
        activityLevel: profile.data.profile.activityLevel,
        goal: profile.data.profile.goal,
      });
    }
  }, [profile.data]);

  const save = useMutation({
    mutationFn: () => api.updateProfile(form),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="font-semibold mb-3">{profile.data?.user.name ?? profile.data?.user.email}</div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Stat
            label={t("profile.daily_calories")}
            value={profile.data?.profile.dailyCalorieTarget ?? "—"}
            unit="ккал"
          />
          <Stat
            label={t("profile.bmi")}
            value={profile.data?.derived.bmi ?? "—"}
          />
        </div>
      </div>

      <div className="card space-y-3">
        <Field
          label={t("profile.age")}
          type="number"
          value={form.age}
          onChange={(v) => setForm({ ...form, age: Number(v) })}
        />
        <Select<Sex>
          label={t("profile.sex")}
          value={form.sex}
          options={[
            { value: "male", label: t("profile.male") },
            { value: "female", label: t("profile.female") },
          ]}
          onChange={(v) => setForm({ ...form, sex: v })}
        />
        <Field
          label={t("profile.height")}
          type="number"
          value={form.heightCm}
          onChange={(v) => setForm({ ...form, heightCm: Number(v) })}
        />
        <Field
          label={t("profile.weight")}
          type="number"
          value={form.weightKg}
          onChange={(v) => setForm({ ...form, weightKg: Number(v) })}
        />
        <Select<ActivityLevel>
          label={t("profile.activity")}
          value={form.activityLevel}
          options={(
            [
              "sedentary",
              "light",
              "moderate",
              "active",
              "very_active",
            ] as const
          ).map((v) => ({
            value: v,
            label: t(`profile.activity_${v}` as const),
          }))}
          onChange={(v) => setForm({ ...form, activityLevel: v })}
        />
        <Select<Goal>
          label={t("profile.goal")}
          value={form.goal}
          options={(["lose", "maintain", "gain"] as const).map((v) => ({
            value: v,
            label: t(`profile.goal_${v}` as const),
          }))}
          onChange={(v) => setForm({ ...form, goal: v })}
        />
        <button
          type="button"
          className="btn-primary w-full"
          onClick={() => save.mutate()}
          disabled={save.isPending}
        >
          {t("common.save")}
        </button>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
}: {
  label: string;
  value: string | number;
  unit?: string;
}): JSX.Element {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-2">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-semibold">
        {value}
        {unit ? <span className="text-xs text-slate-500"> {unit}</span> : null}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  type = "text",
  onChange,
}: {
  label: string;
  value: string | number;
  type?: "text" | "number";
  onChange: (v: string) => void;
}): JSX.Element {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        className="input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}): JSX.Element {
  return (
    <div>
      <label className="label">{label}</label>
      <select
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
