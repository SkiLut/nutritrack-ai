import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useAuthStore, useUIStore } from "../lib/store.js";
import { useT } from "../lib/i18n.js";

export function AuthScreen(): JSX.Element {
  const t = useT();
  const setSession = useAuthStore((s) => s.setSession);
  const { locale, setLocale } = useUIStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      setError(null);
      if (mode === "login") {
        return api.login({ email, password });
      }
      return api.register({ email, password, name });
    },
    onSuccess: (data) => setSession(data),
    onError: (err: any) => setError(err.message ?? "Помилка"),
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-b from-brand-50 to-white dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md card animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center text-lg font-bold">
              N
            </div>
            <div>
              <div className="font-semibold">{t("app.name")}</div>
              <div className="text-xs text-slate-500">{t("app.tagline")}</div>
            </div>
          </div>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as "uk" | "en")}
            className="text-xs bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1"
          >
            <option value="uk">UA</option>
            <option value="en">EN</option>
          </select>
        </div>

        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-5">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === m
                  ? "bg-white dark:bg-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              {m === "login" ? t("auth.login") : t("auth.register")}
            </button>
          ))}
        </div>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          {mode === "register" && (
            <div>
              <label className="label">{t("auth.name")}</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Olena"
              />
            </div>
          )}
          <div>
            <label className="label">{t("auth.email")}</label>
            <input
              className="input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="label">{t("auth.password")}</label>
            <input
              className="input"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <div className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-900/30 rounded-lg p-2">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? t("common.loading")
              : mode === "login"
                ? t("auth.login")
                : t("auth.register")}
          </button>
        </form>

        <div className="mt-4 space-y-2 text-center text-xs text-slate-500">
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="underline"
          >
            {mode === "login" ? t("auth.no_account") : t("auth.have_account")}
          </button>
        </div>
      </div>
    </div>
  );
}
