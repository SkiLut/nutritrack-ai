import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { CircularProgress } from "../components/CircularProgress";
import { MacroBar } from "../components/MacroBar";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";

export function HomeScreen() {
  const t = useT();
  const nav = useNavigation<any>();
  const day = useQuery({ queryKey: ["day"], queryFn: () => api.getDay() });
  const recs = useQuery({
    queryKey: ["recs"],
    queryFn: () => api.recommendations(),
  });

  const target = day.data?.target ?? {
    calories: 2000,
    protein: 100,
    fat: 70,
    carbs: 220,
  };
  const consumed = day.data?.consumed ?? {
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 90 }}>
        <Card>
          <Text style={{ fontSize: 12, color: "#64748b", letterSpacing: 1 }}>
            {t("home.today").toUpperCase()}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 12,
            }}
          >
            <CircularProgress
              value={consumed.calories}
              max={target.calories}
              label={t("home.calories_left")}
            />
            <View style={{ flex: 1, marginLeft: 16 }}>
              <MacroBar
                label={t("home.protein")}
                value={consumed.protein}
                target={target.protein}
                color="#3b82f6"
              />
              <MacroBar
                label={t("home.fat")}
                value={consumed.fat}
                target={target.fat}
                color="#f59e0b"
              />
              <MacroBar
                label={t("home.carbs")}
                value={consumed.carbs}
                target={target.carbs}
                color="#a855f7"
              />
              <MacroBar
                label={t("home.water")}
                value={day.data?.waterMl ?? 0}
                target={day.data?.waterTargetMl ?? 2500}
                color="#0ea5e9"
                unit="мл"
              />
            </View>
          </View>
        </Card>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
          <Tile emoji="📷" label={t("home.photo_food")} onPress={() => nav.navigate("Camera")} />
          <Tile emoji="🛒" label={t("home.scan_barcode")} onPress={() => nav.navigate("Barcode")} />
          <Tile emoji="💧" label={t("water.title")} onPress={() => nav.navigate("Water")} />
          <Tile emoji="⚖️" label={t("weight.title")} onPress={() => nav.navigate("Weight")} />
        </View>

        <Card>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontWeight: "700" }}>{t("home.recommendations")}</Text>
            <Pressable onPress={() => nav.navigate("Chat")}>
              <Text style={{ color: "#10b981", fontSize: 12 }}>
                {t("chat.title")} →
              </Text>
            </Pressable>
          </View>
          <Text style={{ marginTop: 8, color: "#0f172a" }}>
            {recs.data?.summary ?? "—"}
          </Text>
          {recs.data?.tips.map((tip, i) => (
            <Text key={i} style={{ marginTop: 4, color: "#334155" }}>
              • {tip}
            </Text>
          ))}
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
        marginTop: 12,
        shadowColor: "#0f172a",
        shadowOpacity: 0.04,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      }}
    >
      {children}
    </View>
  );
}

function Tile({
  emoji,
  label,
  onPress,
}: {
  emoji: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexBasis: "47%",
        flexGrow: 1,
        backgroundColor: "white",
        padding: 16,
        borderRadius: 20,
        alignItems: "center",
        opacity: pressed ? 0.7 : 1,
        shadowColor: "#0f172a",
        shadowOpacity: 0.04,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      })}
    >
      <Text style={{ fontSize: 28 }}>{emoji}</Text>
      <Text style={{ marginTop: 4, fontWeight: "600", textAlign: "center" }}>{label}</Text>
    </Pressable>
  );
}
