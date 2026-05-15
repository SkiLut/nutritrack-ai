import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";

const PRESETS = [150, 250, 350, 500];

export function WaterScreen() {
  const t = useT();
  const qc = useQueryClient();
  const day = useQuery({ queryKey: ["day"], queryFn: () => api.getDay() });
  const today = useQuery({
    queryKey: ["water-today"],
    queryFn: () => api.waterToday(),
  });
  const add = useMutation({
    mutationFn: (ml: number) => api.addWater(ml),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["water-today"] });
      qc.invalidateQueries({ queryKey: ["day"] });
    },
  });

  const target = day.data?.waterTargetMl ?? 2500;
  const total = today.data?.totalMl ?? 0;
  const pct = Math.min(100, Math.round((total / target) * 100));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <View style={{ padding: 16 }}>
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 20,
            padding: 24,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 48 }}>💧</Text>
          <Text style={{ fontSize: 32, fontWeight: "700", marginTop: 8 }}>
            {total} мл
          </Text>
          <Text style={{ color: "#64748b" }}>
            з {target} мл ({pct}%)
          </Text>
          <View
            style={{
              marginTop: 12,
              height: 10,
              width: "100%",
              backgroundColor: "#e2e8f0",
              borderRadius: 999,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${pct}%`,
                backgroundColor: "#0ea5e9",
              }}
            />
          </View>
        </View>

        <View
          style={{
            marginTop: 12,
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {PRESETS.map((ml) => (
            <Pressable
              key={ml}
              onPress={() => add.mutate(ml)}
              disabled={add.isPending}
              style={{
                flexBasis: "47%",
                flexGrow: 1,
                backgroundColor: "#10b981",
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>+ {ml} мл</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
