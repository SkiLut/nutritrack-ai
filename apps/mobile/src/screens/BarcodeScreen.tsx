import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";
import type { FoodItem, MealType } from "@nutritrack/shared";

export function BarcodeScreen() {
  const t = useT();
  const qc = useQueryClient();
  const nav = useNavigation<any>();
  const [code, setCode] = useState("");
  const [food, setFood] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState("100");
  const [mealType, setMealType] = useState<MealType>("snack");

  const scan = useMutation({
    mutationFn: (c: string) => api.scanBarcode(c),
    onSuccess: (f) => {
      setFood(f);
      setGrams(String(f.servingSizeG ?? 100));
    },
  });

  const add = useMutation({
    mutationFn: () =>
      api.addEntry({
        foodId: food!.id,
        grams: Number(grams) || 0,
        mealType,
        source: "barcode",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["day"] });
      nav.navigate("Tabs", { screen: "Diary" });
    },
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
          <Text style={{ fontWeight: "700" }}>{t("scan.title")}</Text>
          <Text style={{ color: "#64748b", marginTop: 4, fontSize: 12 }}>
            {t("scan.hint")}
          </Text>
          <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="3017620422003"
              keyboardType="numeric"
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: "#e2e8f0",
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
            />
            <Pressable
              onPress={() => scan.mutate(code.trim())}
              style={{
                paddingHorizontal: 16,
                backgroundColor: "#10b981",
                borderRadius: 10,
                justifyContent: "center",
              }}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>OK</Text>
            </Pressable>
          </View>
          {scan.isError && (
            <Text style={{ color: "#ef4444", fontSize: 12, marginTop: 6 }}>
              {(scan.error as any)?.message ?? t("common.error")}
            </Text>
          )}
        </View>

        {food && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <Text style={{ fontWeight: "700" }}>{food.name}</Text>
            <Text style={{ color: "#64748b", fontSize: 12 }}>
              {food.brand ?? ""} • {food.per100g.calories} ккал / 100 г
            </Text>
            <TextInput
              value={grams}
              onChangeText={setGrams}
              keyboardType="numeric"
              placeholder="грами"
              style={{
                marginTop: 12,
                borderWidth: 1,
                borderColor: "#e2e8f0",
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
            />
            <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
              {(["breakfast", "lunch", "dinner", "snack"] as const).map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMealType(m)}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: 10,
                    backgroundColor: mealType === m ? "#10b981" : "#e2e8f0",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: mealType === m ? "white" : "#334155",
                      fontSize: 11,
                    }}
                  >
                    {t(`diary.${m}` as const)}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={() => add.mutate()}
              disabled={add.isPending}
              style={{
                marginTop: 12,
                backgroundColor: "#10b981",
                paddingVertical: 12,
                borderRadius: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>
                {t("diary.add_food")}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
