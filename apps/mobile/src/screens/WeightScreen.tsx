import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";

export function WeightScreen() {
  const t = useT();
  const qc = useQueryClient();
  const [value, setValue] = useState("80");
  const list = useQuery({ queryKey: ["weight"], queryFn: () => api.weight() });
  const add = useMutation({
    mutationFn: () => api.addWeight(Number(value)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["weight"] }),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 20,
            padding: 16,
            marginBottom: 12,
          }}
        >
          <Text style={{ fontWeight: "700" }}>{t("weight.title")}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            keyboardType="numeric"
            placeholder="80"
            style={{
              marginTop: 8,
              borderWidth: 1,
              borderColor: "#e2e8f0",
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
          />
          <Pressable
            onPress={() => add.mutate()}
            style={{
              marginTop: 12,
              backgroundColor: "#10b981",
              paddingVertical: 12,
              borderRadius: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "600" }}>
              {t("weight.add")}
            </Text>
          </Pressable>
        </View>

        <View
          style={{
            backgroundColor: "white",
            borderRadius: 20,
            padding: 16,
          }}
        >
          <Text style={{ fontWeight: "700", marginBottom: 8 }}>Історія</Text>
          {list.data?.logs.length === 0 ? (
            <Text style={{ color: "#94a3b8" }}>Записів ще немає</Text>
          ) : (
            list.data?.logs
              .slice()
              .reverse()
              .map((l) => (
                <View
                  key={l.id}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingVertical: 6,
                    borderBottomWidth: 1,
                    borderColor: "#f1f5f9",
                  }}
                >
                  <Text style={{ color: "#64748b" }}>{l.date}</Text>
                  <Text style={{ fontWeight: "600" }}>{l.weightKg} кг</Text>
                </View>
              ))
          )}
          {list.data?.forecast.in7d && (
            <Text style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
              Прогноз 7 днів: {list.data.forecast.in7d} кг
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
