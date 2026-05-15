import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../state/auth";
import { AuthScreen } from "../screens/AuthScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { DiaryScreen } from "../screens/DiaryScreen";
import { AnalyticsScreen } from "../screens/AnalyticsScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { CameraScreen } from "../screens/CameraScreen";
import { BarcodeScreen } from "../screens/BarcodeScreen";
import { WaterScreen } from "../screens/WaterScreen";
import { WeightScreen } from "../screens/WeightScreen";
import { ChatScreen } from "../screens/ChatScreen";

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function TabBar() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#10b981",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: "home",
            Diary: "book",
            Analytics: "stats-chart",
            Profile: "person",
          };
          const name = map[route.name] ?? "ellipse";
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Diary" component={DiaryScreen} />
      <Tabs.Screen name="Analytics" component={AnalyticsScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const user = useAuthStore((s) => s.user);
  if (!user) return <AuthScreen />;

  return (
    <Stack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      <Stack.Screen
        name="Tabs"
        component={TabBar}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Camera" component={CameraScreen} options={{ title: "Сфотографувати їжу" }} />
      <Stack.Screen name="Barcode" component={BarcodeScreen} options={{ title: "Штрихкод" }} />
      <Stack.Screen name="Water" component={WaterScreen} options={{ title: "Вода" }} />
      <Stack.Screen name="Weight" component={WeightScreen} options={{ title: "Вага" }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: "AI асистент" }} />
    </Stack.Navigator>
  );
}
