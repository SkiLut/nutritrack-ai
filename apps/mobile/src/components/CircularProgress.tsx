import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";

interface Props {
  value: number;
  max: number;
  label: string;
  unit?: string;
  size?: number;
  stroke?: number;
}

export function CircularProgress({
  value,
  max,
  label,
  unit = "ккал",
  size = 180,
  stroke = 14,
}: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const safeMax = max <= 0 ? 1 : max;
  const pct = Math.max(0, Math.min(1, value / safeMax));
  const offset = c * (1 - pct);
  const left = Math.max(0, Math.round(max - value));

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#e2e8f0"
          strokeWidth={stroke}
          fill="transparent"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#10b981"
          strokeWidth={stroke}
          fill="transparent"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={{ position: "absolute", alignItems: "center" }}>
        <Text style={{ fontSize: 30, fontWeight: "700" }}>{Math.round(value)}</Text>
        <Text style={{ fontSize: 11, color: "#94a3b8" }}>/ {max}</Text>
        <Text style={{ fontSize: 10, color: "#64748b", letterSpacing: 1, marginTop: 2 }}>
          {label}
        </Text>
        <Text style={{ fontSize: 12, color: "#059669", marginTop: 2, fontWeight: "600" }}>
          {left} {unit}
        </Text>
      </View>
    </View>
  );
}
