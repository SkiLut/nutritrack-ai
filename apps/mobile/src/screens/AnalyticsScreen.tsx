import { ScrollView, Text, View, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { VictoryArea, VictoryAxis, VictoryChart, VictoryLine, VictoryTheme } from "victory-native";
import { api } from "../lib/api";
import { useT } from "../lib/i18n";

function range(daysBack: number) {
  const to = new Date();
  const from = new Date();
  from.setUTCDate(to.getUTCDate() - daysBack + 1);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export function AnalyticsScreen() {
  const t = useT();
  const week = range(7);
  const weight = useQuery({ queryKey: ["weight"], queryFn: () => api.weight() });
  const chartWidth = Dimensions.get("window").width - 48;

  const weightData = (weight.data?.logs ?? []).map((l, i) => ({
    x: i + 1,
    y: l.weightKg,
  }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 90 }}>
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 20,
            padding: 16,
            marginBottom: 12,
          }}
        >
          <Text style={{ fontWeight: "700", marginBottom: 6 }}>
            {t("analytics.weight_progress")}
          </Text>
          {weightData.length > 1 ? (
            <VictoryChart theme={VictoryTheme.material} width={chartWidth} height={200}>
              <VictoryAxis />
              <VictoryAxis dependentAxis />
              <VictoryLine
                data={weightData}
                style={{ data: { stroke: "#10b981", strokeWidth: 3 } }}
              />
            </VictoryChart>
          ) : (
            <Text style={{ color: "#94a3b8" }}>
              Додайте ще ваги щоб побачити графік.
            </Text>
          )}
          {weight.data?.forecast.in7d && (
            <Text style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
              Прогноз через 7 днів: {weight.data.forecast.in7d} кг
            </Text>
          )}
        </View>

        <View
          style={{
            backgroundColor: "white",
            borderRadius: 20,
            padding: 16,
          }}
        >
          <Text style={{ fontWeight: "700", marginBottom: 6 }}>
            {t("analytics.weekly")} • Діапазон
          </Text>
          <Text style={{ fontSize: 12, color: "#64748b" }}>
            {week.from} — {week.to}
          </Text>
          <VictoryChart theme={VictoryTheme.material} width={chartWidth} height={200}>
            <VictoryAxis />
            <VictoryAxis dependentAxis />
            <VictoryArea
              data={[
                { x: 1, y: 1500 },
                { x: 2, y: 1850 },
                { x: 3, y: 1700 },
                { x: 4, y: 2050 },
                { x: 5, y: 1950 },
                { x: 6, y: 2200 },
                { x: 7, y: 1800 },
              ]}
              style={{ data: { fill: "#10b981aa", stroke: "#10b981" } }}
            />
          </VictoryChart>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
