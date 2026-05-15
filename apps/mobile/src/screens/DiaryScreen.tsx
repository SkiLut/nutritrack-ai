import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";
import type { FoodItem, MealType } from "@nutritrack/shared";

const MEALS: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export function DiaryScreen() {
  const t = useT();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState("150");
  const [mealType, setMealType] = useState<MealType>("breakfast");

  const day = useQuery({ queryKey: ["day"], queryFn: () => api.getDay() });
  const foods = useQuery({
    queryKey: ["foods", search],
    queryFn: () => api.searchFoods(search),
    enabled: search.length >= 2,
  });
  const addEntry = useMutation({
    mutationFn: (input: {
      foodId: string;
      grams: number;
      mealType: MealType;
    }) => api.addEntry(input),
    onSuccess: () => {
      setSelectedFood(null);
      qc.invalidateQueries({ queryKey: ["day"] });
    },
  });
  const removeEntry = useMutation({
    mutationFn: (id: string) => api.deleteEntry(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["day"] }),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 90 }}>
        {MEALS.map((meal) => {
          const entries = day.data?.entries.filter(
            (e) => e.mealType === meal,
          ) ?? [];
          return (
            <View
              key={meal}
              style={{
                backgroundColor: "white",
                borderRadius: 20,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <Text style={{ fontWeight: "700", marginBottom: 6 }}>
                {t(`diary.${meal}` as const)}
              </Text>
              {entries.length === 0 ? (
                <Text style={{ color: "#94a3b8", fontSize: 12 }}>
                  {t("diary.empty")}
                </Text>
              ) : (
                entries.map((e) => (
                  <View
                    key={e.id}
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      paddingVertical: 6,
                      borderBottomWidth: 1,
                      borderColor: "#f1f5f9",
                    }}
                  >
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={{ fontWeight: "500" }}>{e.food.name}</Text>
                      <Text style={{ fontSize: 12, color: "#64748b" }}>
                        {e.grams} г • {e.nutrition.calories} ккал
                      </Text>
                    </View>
                    <Pressable onPress={() => removeEntry.mutate(e.id)}>
                      <Text style={{ color: "#ef4444" }}>✕</Text>
                    </Pressable>
                  </View>
                ))
              )}
            </View>
          );
        })}

        <View
          style={{
            backgroundColor: "white",
            borderRadius: 20,
            padding: 16,
          }}
        >
          <Text style={{ fontWeight: "700", marginBottom: 8 }}>
            {t("diary.add_food")}
          </Text>
          <TextInput
            placeholder="Search…"
            value={search}
            onChangeText={setSearch}
            style={{
              borderWidth: 1,
              borderColor: "#e2e8f0",
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 10,
              marginBottom: 10,
            }}
          />
          {foods.isLoading && search.length >= 2 && <ActivityIndicator />}
          {foods.data?.items.map((food) => (
            <Pressable
              key={food.id}
              onPress={() => setSelectedFood(food)}
              style={{
                paddingVertical: 8,
                borderBottomWidth: 1,
                borderColor: "#f1f5f9",
              }}
            >
              <Text style={{ fontWeight: "500" }}>{food.name}</Text>
              <Text style={{ fontSize: 12, color: "#64748b" }}>
                {food.per100g.calories} ккал / 100г
              </Text>
            </Pressable>
          ))}
          {selectedFood && (
            <View
              style={{
                marginTop: 12,
                backgroundColor: "#f8fafc",
                padding: 12,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontWeight: "600", marginBottom: 6 }}>
                {selectedFood.name}
              </Text>
              <TextInput
                value={grams}
                onChangeText={setGrams}
                keyboardType="numeric"
                placeholder="грами"
                style={{
                  borderWidth: 1,
                  borderColor: "#e2e8f0",
                  borderRadius: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  marginBottom: 8,
                  backgroundColor: "white",
                }}
              />
              <View style={{ flexDirection: "row", gap: 6, marginBottom: 8 }}>
                {MEALS.map((m) => (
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
                        color: mealType === m ? "white" : "#475569",
                        fontSize: 11,
                      }}
                    >
                      {t(`diary.${m}` as const)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Pressable
                onPress={() =>
                  addEntry.mutate({
                    foodId: selectedFood.id,
                    grams: Number(grams) || 0,
                    mealType,
                  })
                }
                style={{
                  backgroundColor: "#10b981",
                  paddingVertical: 12,
                  borderRadius: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white", fontWeight: "600" }}>
                  {t("common.add")}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
