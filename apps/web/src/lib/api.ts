import type {
  AuthResponse,
  DailySummary,
  FoodItem,
  UserProfile,
  WaterLog,
  WeightLog,
} from "@nutritrack/shared";

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://localhost:4000";

const TOKEN_KEY = "nutritrack.tokens";

interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export const tokenStore = {
  get(): StoredTokens | null {
    try {
      const raw = localStorage.getItem(TOKEN_KEY);
      return raw ? (JSON.parse(raw) as StoredTokens) : null;
    } catch {
      return null;
    }
  },
  set(tokens: StoredTokens | null): void {
    if (!tokens) localStorage.removeItem(TOKEN_KEY);
    else localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
  },
};

async function request<T>(
  path: string,
  init: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (!(init.body instanceof FormData) && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (init.auth !== false) {
    const tokens = tokenStore.get();
    if (tokens) headers.set("Authorization", `Bearer ${tokens.accessToken}`);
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
    (error as any).details = body.details;
    throw error;
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  base: API_BASE,
  async register(input: {
    email: string;
    password: string;
    name?: string;
  }): Promise<AuthResponse> {
    const res = await request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
      auth: false,
    });
    tokenStore.set(res.tokens);
    return res;
  },
  async login(input: { email: string; password: string }): Promise<AuthResponse> {
    const res = await request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
      auth: false,
    });
    tokenStore.set(res.tokens);
    return res;
  },
  async logout(): Promise<void> {
    const tokens = tokenStore.get();
    if (tokens) {
      try {
        await request("/api/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken: tokens.refreshToken }),
          auth: false,
        });
      } catch {
        // ignore
      }
    }
    tokenStore.set(null);
  },
  getProfile(): Promise<{
    user: AuthResponse["user"];
    profile: UserProfile;
    derived: { bmi: number | null; bmiCategory: string | null };
  }> {
    return request("/api/profile");
  },
  updateProfile(
    input: Partial<
      UserProfile & {
        name: string;
        locale: string;
        theme: "light" | "dark" | "system";
      }
    >,
  ) {
    return request("/api/profile", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },
  getDay(date?: string): Promise<DailySummary> {
    const qs = date ? `?date=${date}` : "";
    return request(`/api/meals/day${qs}`);
  },
  addEntry(input: {
    foodId: string;
    grams: number;
    mealType: "breakfast" | "lunch" | "dinner" | "snack";
    date?: string;
    source?: "manual" | "barcode" | "ai_photo" | "ocr";
    imageUrl?: string;
  }) {
    return request("/api/meals/entries", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  deleteEntry(id: string) {
    return request(`/api/meals/entries/${id}`, { method: "DELETE" });
  },
  searchFoods(q: string): Promise<{ items: FoodItem[] }> {
    return request(`/api/foods?q=${encodeURIComponent(q)}`);
  },
  scanBarcode(code: string): Promise<FoodItem> {
    return request(`/api/scan-barcode?code=${encodeURIComponent(code)}`);
  },
  analyzePhoto(file: File): Promise<{
    imageUrl: string;
    detections: Array<{
      foodId: string;
      name: string;
      estimatedGrams: number;
      confidence: number;
      nutrition: { calories: number; protein: number; fat: number; carbs: number };
    }>;
  }> {
    const fd = new FormData();
    fd.append("image", file);
    return request("/api/ai/analyze-food-photo", {
      method: "POST",
      body: fd,
    });
  },
  weight(): Promise<{
    logs: WeightLog[];
    forecast: { in7d: number | null; in30d: number | null };
  }> {
    return request("/api/weight");
  },
  addWeight(input: { date?: string; weightKg: number; note?: string }) {
    return request<WeightLog>("/api/weight", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  waterToday(): Promise<{ totalMl: number }> {
    return request("/api/water/today");
  },
  addWater(input: { ml: number; date?: string }) {
    return request<WaterLog>("/api/water", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  analyticsNutrition(from: string, to: string) {
    return request<
      Array<{
        date: string;
        calories: number;
        protein: number;
        fat: number;
        carbs: number;
      }>
    >(`/api/analytics/nutrition?from=${from}&to=${to}`);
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

export type Api = typeof api;
