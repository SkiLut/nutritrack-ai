import { create } from "zustand";
import type { Locale } from "@nutritrack/shared";
import type { AuthResponse, UserProfile } from "@nutritrack/shared";

interface UIState {
  locale: Locale;
  theme: "light" | "dark" | "system";
  setLocale: (l: Locale) => void;
  setTheme: (t: "light" | "dark" | "system") => void;
}

export const useUIStore = create<UIState>((set) => ({
  locale: (localStorage.getItem("locale") as Locale | null) ?? "uk",
  theme:
    (localStorage.getItem("theme") as "light" | "dark" | "system" | null) ??
    "system",
  setLocale: (locale) => {
    localStorage.setItem("locale", locale);
    set({ locale });
  },
  setTheme: (theme) => {
    localStorage.setItem("theme", theme);
    set({ theme });
  },
}));

interface AuthState {
  user: AuthResponse["user"] | null;
  profile: UserProfile | null;
  hydrated: boolean;
  setSession: (s: AuthResponse | null) => void;
  setProfile: (p: UserProfile) => void;
  setHydrated: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  hydrated: false,
  setSession: (s) =>
    set({
      user: s?.user ?? null,
      profile: s?.profile ?? null,
    }),
  setProfile: (profile) => set({ profile }),
  setHydrated: (v) => set({ hydrated: v }),
}));
