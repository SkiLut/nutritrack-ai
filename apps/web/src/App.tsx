import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, tokenStore } from "./lib/api.js";
import { useAuthStore, useUIStore } from "./lib/store.js";
import { Layout } from "./components/Layout.js";
import { AuthScreen } from "./screens/AuthScreen.js";
import { DashboardScreen } from "./screens/DashboardScreen.js";
import { DiaryScreen } from "./screens/DiaryScreen.js";
import { AnalyticsScreen } from "./screens/AnalyticsScreen.js";
import { ProfileScreen } from "./screens/ProfileScreen.js";
import { ScanScreen } from "./screens/ScanScreen.js";
import { CameraScreen } from "./screens/CameraScreen.js";
import { WaterScreen } from "./screens/WaterScreen.js";
import { WeightScreen } from "./screens/WeightScreen.js";
import { ChatScreen } from "./screens/ChatScreen.js";
import { OnboardingScreen } from "./screens/OnboardingScreen.js";

export function App(): JSX.Element {
  const theme = useUIStore((s) => s.theme);
  const { user, hydrated, setSession, setHydrated } = useAuthStore();
  const location = useLocation();

  // Hydrate session by fetching profile if we have a token.
  useQuery({
    queryKey: ["bootstrap"],
    queryFn: async () => {
      const tokens = tokenStore.get();
      if (!tokens) {
        setHydrated(true);
        return null;
      }
      try {
        const me = await api.getProfile();
        setSession({
          user: me.user,
          profile: me.profile,
          tokens,
        });
      } catch {
        tokenStore.set(null);
        setSession(null);
      } finally {
        setHydrated(true);
      }
      return null;
    },
    retry: false,
    staleTime: Infinity,
  });

  // Apply theme to <html>.
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const wantsDark =
        theme === "dark" ||
        (theme === "system" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", wantsDark);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Завантаження…
      </div>
    );
  }

  if (!user) {
    if (location.pathname === "/onboarding") {
      return <OnboardingScreen />;
    }
    return <AuthScreen />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardScreen />} />
        <Route path="/diary" element={<DiaryScreen />} />
        <Route path="/analytics" element={<AnalyticsScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="/scan" element={<ScanScreen />} />
        <Route path="/camera" element={<CameraScreen />} />
        <Route path="/water" element={<WaterScreen />} />
        <Route path="/weight" element={<WeightScreen />} />
        <Route path="/chat" element={<ChatScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
