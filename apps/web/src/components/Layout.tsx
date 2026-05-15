import { NavLink, useNavigate } from "react-router-dom";
import { useT } from "../lib/i18n.js";
import { useAuthStore, useUIStore } from "../lib/store.js";
import { api } from "../lib/api.js";

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { to: "/", labelKey: "tab.home" as const, icon: "🏠" },
  { to: "/diary", labelKey: "tab.diary" as const, icon: "📔" },
  { to: "/analytics", labelKey: "tab.analytics" as const, icon: "📊" },
  { to: "/profile", labelKey: "tab.profile" as const, icon: "👤" },
];

export function Layout({ children }: LayoutProps): JSX.Element {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { locale, setLocale, theme, setTheme } = useUIStore();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 backdrop-blur bg-white/80 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-500 text-white flex items-center justify-center font-bold">
              N
            </div>
            <div className="font-semibold">{t("app.name")}</div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as "uk" | "en")}
              className="text-xs bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1"
              aria-label="locale"
            >
              <option value="uk">UA</option>
              <option value="en">EN</option>
            </select>
            <button
              type="button"
              className="text-sm"
              onClick={() =>
                setTheme(theme === "dark" ? "light" : "dark")
              }
              aria-label="toggle theme"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            {user && (
              <button
                type="button"
                className="text-xs text-slate-500"
                onClick={async () => {
                  await api.logout();
                  window.location.reload();
                }}
              >
                {t("auth.logout")}
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 pb-28 animate-fade-in">
        {children}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-t border-slate-100 dark:border-slate-800">
        <div className="max-w-3xl mx-auto grid grid-cols-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2.5 text-xs transition ${
                  isActive
                    ? "text-brand-600 dark:text-brand-400"
                    : "text-slate-500 dark:text-slate-400"
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span>{t(item.labelKey)}</span>
            </NavLink>
          ))}
        </div>
      </nav>
      <button
        type="button"
        className="fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full bg-brand-500 text-white shadow-lg flex items-center justify-center text-2xl hover:bg-brand-600 active:scale-95 transition"
        onClick={() => navigate("/camera")}
        title={t("home.photo_food")}
      >
        📷
      </button>
    </div>
  );
}
