import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";
import type { MealType } from "@nutritrack/shared";

interface Detection {
  foodId: string;
  name: string;
  estimatedGrams: number;
  confidence: number;
  nutrition: { calories: number; protein: number; fat: number; carbs: number };
}

export function CameraScreen() {
  const t = useT();
  const qc = useQueryClient();
  const nav = useNavigation<any>();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [mealType, setMealType] = useState<MealType>("lunch");

  const analyze = useMutation({
    mutationFn: (uri: string) => api.analyzePhoto(uri),
    onSuccess: (res) => setDetections(res.detections),
  });

  const addAll = useMutation({
    mutationFn: async () => {
      for (const d of detections) {
        await api.addEntry({
          foodId: d.foodId,
          grams: d.estimatedGrams,
          mealType,
          source: "ai_photo",
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["day"] });
      nav.navigate("Tabs", { screen: "Diary" });
    },
  });

  const pickImage = async (fromCamera: boolean) => {
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      setDetections([]);
      analyze.mutate(uri);
    }
  };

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
          <Text style={{ fontWeight: "700" }}>{t("home.photo_food")}</Text>
          <Text style={{ color: "#64748b", marginTop: 4, fontSize: 12 }}>
            AI визначить страву та порцію.
          </Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
            <Pressable
              onPress={() => pickImage(true)}
              style={{
                flex: 1,
                backgroundColor: "#10b981",
                paddingVertical: 12,
                borderRadius: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>📷 Камера</Text>
            </Pressable>
            <Pressable
              onPress={() => pickImage(false)}
              style={{
                flex: 1,
                backgroundColor: "#e2e8f0",
                paddingVertical: 12,
                borderRadius: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontWeight: "600", color: "#0f172a" }}>
                🖼️ Галерея
              </Text>
            </Pressable>
          </View>
        </View>

        {imageUri && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 20,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <Image
              source={{ uri: imageUri }}
              style={{ width: "100%", height: 240, borderRadius: 16 }}
              resizeMode="cover"
            />
            {analyze.isPending && (
              <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
                <ActivityIndicator />
                <Text style={{ marginLeft: 8, color: "#64748b" }}>
                  {t("ai.analyzing")}
                </Text>
              </View>
            )}
          </View>
        )}

        {detections.length > 0 && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <Text style={{ fontWeight: "700", marginBottom: 8 }}>
              {t("ai.detected")}
            </Text>
            {detections.map((d, i) => (
              <View
                key={i}
                style={{
                  padding: 10,
                  backgroundColor: "#f8fafc",
                  borderRadius: 12,
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontWeight: "600" }}>{d.name}</Text>
                  <Text style={{ color: "#10b981" }}>
                    {Math.round(d.confidence * 100)}%
                  </Text>
                </View>
                <Text style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                  {d.estimatedGrams} г • {d.nutrition.calories} ккал • Б{" "}
                  {d.nutrition.protein} Ж {d.nutrition.fat} В {d.nutrition.carbs}
                </Text>
              </View>
            ))}
            <Pressable
              onPress={() => addAll.mutate()}
              disabled={addAll.isPending}
              style={{
                marginTop: 8,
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
