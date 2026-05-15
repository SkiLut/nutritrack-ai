import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, tokenStore } from "../lib/api";
import { useAuthStore } from "../state/auth";
import { useT } from "../lib/i18n";
import type { ActivityLevel, Goal, Sex } from "@nutritrack/shared";

export function ProfileScreen() {
  const t = useT();
  const qc = useQueryClient();
  const setSession = useAuthStore((s) => s.setSession);
  const profile = useQuery({
    queryKey: ["profile"],
    queryFn: () => api.getProfile(),
  });
  const [form, setForm] = useState({
    age: "30",
    sex: "male" as Sex,
    heightCm: "178",
    weightKg: "80",
    activityLevel: "moderate" as ActivityLevel,
    goal: "maintain" as Goal,
  });

  useEffect(() => {
    if (profile.data?.profile) {
      const p = profile.data.profile;
      setForm({
        age: String(p.age ?? 30),
        sex: p.sex ?? "male",
        heightCm: String(p.heightCm ?? 178),
        weightKg: String(p.weightKg ?? 80),
        activityLevel: p.activityLevel,
        goal: p.goal,
      });
    }
  }, [profile.data]);

  const save = useMutation({
    mutationFn: () =>
      api.updateProfile({
        age: Number(form.age) || undefined,
        sex: form.sex,
        heightCm: Number(form.heightCm) || undefined,
        weightKg: Number(form.weightKg) || undefined,
        activityLevel: form.activityLevel,
        goal: form.goal,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 90 }}>
        <Card>
          <Text style={{ fontWeight: "700" }}>
            {profile.data?.user.name ?? profile.data?.user.email}
          </Text>
          <Text style={{ color: "#64748b", marginTop: 2, fontSize: 12 }}>
            {profile.data?.user.email}
          </Text>
          <View style={{ flexDirection: "row", marginTop: 12, gap: 12 }}>
            <Stat
              label={t("profile.daily_calories")}
              value={profile.data?.profile.dailyCalorieTarget ?? "—"}
              unit="ккал"
            />
            <Stat
              label={t("profile.bmi")}
              value={profile.data?.derived.bmi ?? "—"}
            />
          </View>
        </Card>

        <Card>
          <Field
            label={t("profile.age")}
            value={form.age}
            keyboardType="numeric"
            onChangeText={(v) => setForm({ ...form, age: v })}
          />
          <RowChoice
            label={t("profile.sex")}
            value={form.sex}
            options={[
              { value: "male", label: t("profile.male") },
              { value: "female", label: t("profile.female") },
            ]}
            onChange={(v) => setForm({ ...form, sex: v as Sex })}
          />
          <Field
            label={t("profile.height")}
            value={form.heightCm}
            keyboardType="numeric"
            onChangeText={(v) => setForm({ ...form, heightCm: v })}
          />
          <Field
            label={t("profile.weight")}
            value={form.weightKg}
            keyboardType="numeric"
            onChangeText={(v) => setForm({ ...form, weightKg: v })}
          />
          <RowChoice
            label={t("profile.activity")}
            value={form.activityLevel}
            options={(["sedentary", "light", "moderate", "active", "very_active"] as const).map(
              (v) => ({ value: v, label: t(`profile.activity_${v}` as const) }),
            )}
            onChange={(v) =>
              setForm({ ...form, activityLevel: v as ActivityLevel })
            }
          />
          <RowChoice
            label={t("profile.goal")}
            value={form.goal}
            options={(["lose", "maintain", "gain"] as const).map((v) => ({
              value: v,
              label: t(`profile.goal_${v}` as const),
            }))}
            onChange={(v) => setForm({ ...form, goal: v as Goal })}
          />
          <Pressable
            onPress={() => save.mutate()}
            disabled={save.isPending}
            style={{
              marginTop: 12,
              backgroundColor: "#10b981",
              paddingVertical: 12,
              borderRadius: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "600" }}>
              {t("common.save")}
            </Text>
          </Pressable>
        </Card>

        <Card>
          <Pressable
            onPress={async () => {
              await api.logout();
              tokenStore.setMemory(null);
              setSession(null);
            }}
          >
            <Text style={{ color: "#ef4444", textAlign: "center" }}>
              {t("auth.logout")}
            </Text>
          </Pressable>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: "white",
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
      }}
    >
      {children}
    </View>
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
}) {
  return (
    <View
      style={{
        flex: 1,
        padding: 10,
        backgroundColor: "#f8fafc",
        borderRadius: 12,
      }}
    >
      <Text style={{ fontSize: 11, color: "#64748b" }}>{label}</Text>
      <Text style={{ fontWeight: "700", marginTop: 2 }}>
        {String(value)}
        {unit ? <Text style={{ fontSize: 10, color: "#94a3b8" }}> {unit}</Text> : null}
      </Text>
    </View>
  );
}

function Field({
  label,
  ...rest
}: { label: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={{ fontSize: 11, color: "#64748b", marginBottom: 2 }}>
        {label}
      </Text>
      <TextInput
        {...rest}
        style={{
          borderWidth: 1,
          borderColor: "#e2e8f0",
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}
      />
    </View>
  );
}

function RowChoice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>
        {label}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {options.map((o) => (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 10,
              backgroundColor: value === o.value ? "#10b981" : "#e2e8f0",
            }}
          >
            <Text
              style={{
                color: value === o.value ? "white" : "#334155",
                fontSize: 12,
              }}
            >
              {o.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
