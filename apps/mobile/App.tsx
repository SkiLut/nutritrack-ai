import "react-native-gesture-handler";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { useAuthStore } from "./src/state/auth";
import { api, tokenStore } from "./src/lib/api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

export default function App() {
  const [ready, setReady] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    void (async () => {
      try {
        const raw = await AsyncStorage.getItem("nutritrack.tokens");
        if (raw) {
          tokenStore.setMemory(JSON.parse(raw));
          try {
            const me = await api.getProfile();
            setSession({ user: me.user, profile: me.profile, tokens: tokenStore.get()! });
          } catch {
            await AsyncStorage.removeItem("nutritrack.tokens");
            tokenStore.setMemory(null);
            setSession(null);
          }
        }
      } finally {
        setReady(true);
      }
    })();
  }, [setSession]);

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
        <StatusBar style="auto" />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
