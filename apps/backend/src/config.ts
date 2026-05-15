import "dotenv/config";

function env(name: string, fallback?: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    if (fallback !== undefined) return fallback;
    return "";
  }
  return value;
}

function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  env: env("NODE_ENV", "development"),
  port: envInt("PORT", 4000),
  logLevel: env("LOG_LEVEL", "info"),

  databaseUrl: env(
    "DATABASE_URL",
    "postgresql://nutritrack:nutritrack@localhost:5432/nutritrack?schema=public",
  ),

  jwt: {
    accessSecret: env("JWT_SECRET", "dev-access-secret-change-me"),
    accessExpiresIn: env("JWT_EXPIRES_IN", "7d"),
    refreshSecret: env("JWT_REFRESH_SECRET", "dev-refresh-secret-change-me"),
    refreshExpiresIn: env("JWT_REFRESH_EXPIRES_IN", "30d"),
  },

  cors: {
    origins: env("CORS_ORIGINS", "*")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  },

  rateLimit: {
    windowMs: envInt("RATE_LIMIT_WINDOW_MS", 15 * 60 * 1000),
    max: envInt("RATE_LIMIT_MAX", 200),
  },

  ai: {
    openaiApiKey: env("OPENAI_API_KEY", ""),
    openaiVisionModel: env("OPENAI_VISION_MODEL", "gpt-4o-mini"),
    openaiChatModel: env("OPENAI_CHAT_MODEL", "gpt-4o-mini"),
    geminiApiKey: env("GEMINI_API_KEY", ""),
    googleVisionApiKey: env("GOOGLE_VISION_API_KEY", ""),
  },

  storage: {
    s3Endpoint: env("S3_ENDPOINT", ""),
    s3Region: env("S3_REGION", "us-east-1"),
    s3Bucket: env("S3_BUCKET", "nutritrack-ai"),
    s3AccessKey: env("S3_ACCESS_KEY_ID", ""),
    s3SecretKey: env("S3_SECRET_ACCESS_KEY", ""),
    s3PublicBase: env("S3_PUBLIC_URL_BASE", ""),
  },

  external: {
    usdaApiKey: env("USDA_FDC_API_KEY", "DEMO_KEY"),
    offUserAgent: env(
      "OPENFOODFACTS_USER_AGENT",
      "NutriTrackAI/1.0 (contact@example.com)",
    ),
  },
} as const;

export type AppConfig = typeof config;
