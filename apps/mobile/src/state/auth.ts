import { create } from "zustand";
import type { AuthResponse, UserProfile, Locale } from "@nutritrack/shared";

interface AuthState {
  user: AuthResponse["user"] | null;
  profile: UserProfile | null;
  locale: Locale;
  setSession: (s: AuthResponse | null) => void;
  setLocale: (l: Locale) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  locale: "uk",
  setSession: (s) =>
    set({
      user: s?.user ?? null,
      profile: s?.profile ?? null,
    }),
  setLocale: (locale) => set({ locale }),
}));
