import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  AuthResponse,
  DailySummary,
  FoodItem,
  UserProfile,
  WaterLog,
  WeightLog,
} from "@nutritrack/shared";

const API_BASE =
  (Constants?.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl ??
  "http://localhost:4000";

const TOKEN_KEY = "nutritrack.tokens";

interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

let memoryTokens: StoredTokens | null = null;

export const tokenStore = {
  get(): StoredTokens | null {
    return memoryTokens;
  },
  setMemory(tokens: StoredTokens | null): void {
    memoryTokens = tokens;
  },
  async persist(tokens: StoredTokens | null): Promise<void> {
    memoryTokens = tokens;
    if (tokens) {
      await AsyncStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  },
};

async function request<T>(
  path: string,
  init: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const headers = new Headers((init.headers as any) ?? {});
  headers.set("Accept", "application/json");
  if (!(init.body instanceof FormData) && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (init.auth !== false && memoryTokens) {
    headers.set("Authorization", `Bearer ${memoryTokens.accessToken}`);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    let body: any = {};
    try {
      body = await res.json();
    } catch {
      /* ignore */
    }
    const error = new Error(body.error ?? `HTTP ${res.status}`);
    (error as any).status = res.status;
    throw error;
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  base: API_BASE,
  async register(input: { email: string; password: string; name?: string }) {
    const res = await request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
      auth: false,
    });
    await tokenStore.persist(res.tokens);
    return res;
  },
  async login(input: { email: string; password: string }) {
    const res = await request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
      auth: false,
    });
    await tokenStore.persist(res.tokens);
    return res;
  },
  async logout() {
    const t = tokenStore.get();
    if (t) {
      try {
        await request("/api/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken: t.refreshToken }),
          auth: false,
        });
      } catch {
        // ignore
      }
    }
    await tokenStore.persist(null);
  },
  getProfile() {
    return request<{
      user: AuthResponse["user"];
      profile: UserProfile;
      derived: { bmi: number | null; bmiCategory: string | null };
    }>("/api/profile");
  },
  updateProfile(input: Partial<UserProfile & { name: string; locale: string }>) {
    return request("/api/profile", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
  getDay(date?: string) {
    const qs = date ? `?date=${date}` : "";
    return request<DailySummary>(`/api/meals/day${qs}`);
  },
  addEntry(input: {
    foodId: string;
    grams: number;
    mealType: "breakfast" | "lunch" | "dinner" | "snack";
    source?: "manual" | "barcode" | "ai_photo" | "ocr";
  }) {
    return request("/api/meals/entries", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  deleteEntry(id: string) {
    return request(`/api/meals/entries/${id}`, { method: "DELETE" });
  },
  searchFoods(q: string) {
    return request<{ items: FoodItem[] }>(
      `/api/foods?q=${encodeURIComponent(q)}`,
    );
  },
  scanBarcode(code: string) {
    return request<FoodItem>(`/api/scan-barcode?code=${code}`);
  },
  analyzePhoto(uri: string) {
    const form = new FormData();
    // @ts-expect-error RN-specific FormData payload
    form.append("image", { uri, name: "food.jpg", type: "image/jpeg" });
    return request<{
      imageUrl: string;
      detections: Array<{
        foodId: string;
        name: string;
        estimatedGrams: number;
        confidence: number;
        nutrition: {
          calories: number;
          protein: number;
          fat: number;
          carbs: number;
        };
      }>;
    }>("/api/ai/analyze-food-photo", {
      method: "POST",
      body: form as unknown as BodyInit,
    });
  },
  waterToday() {
    return request<{ totalMl: number }>("/api/water/today");
  },
  addWater(ml: number) {
    return request<WaterLog>("/api/water", {
      method: "POST",
      body: JSON.stringify({ ml }),
    });
  },
  weight() {
    return request<{
      logs: WeightLog[];
      forecast: { in7d: number | null; in30d: number | null };
    }>("/api/weight");
  },
  addWeight(kg: number) {
    return request<WeightLog>("/api/weight", {
      method: "POST",
      body: JSON.stringify({ weightKg: kg }),
    });
  },
  recommendations() {
    return request<{ summary: string; tips: string[] }>(
      "/api/analytics/recommendations",
    );
  },
  chat(messages: Array<{ role: "user" | "assistant"; content: string }>) {
    return request<{ reply: string }>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages }),
    });
  },
};
