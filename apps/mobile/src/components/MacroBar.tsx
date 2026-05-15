import { View, Text } from "react-native";

interface Props {
  label: string;
  value: number;
  target: number;
  color: string;
  unit?: string;
}

export function MacroBar({ label, value, target, color, unit = "г" }: Props) {
  const safe = target <= 0 ? 1 : target;
  const pct = Math.max(0, Math.min(1, value / safe));
  return (
    <View style={{ marginBottom: 8 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 12, color: "#64748b" }}>{label}</Text>
        <Text style={{ fontSize: 12, fontWeight: "600" }}>
          {Math.round(value)} / {target} {unit}
        </Text>
      </View>
      <View
        style={{
          marginTop: 4,
          height: 8,
          borderRadius: 999,
          backgroundColor: "#e2e8f0",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${pct * 100}%`,
            backgroundColor: color,
            borderRadius: 999,
          }}
        />
      </View>
    </View>
  );
}
