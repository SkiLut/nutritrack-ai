import { Link } from "react-router-dom";
import { useT } from "../lib/i18n.js";

export function OnboardingScreen(): JSX.Element {
  const t = useT();
  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-500 to-brand-700 text-white p-8 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="text-5xl mb-4">🥗</div>
        <h1 className="text-3xl font-bold mb-2">{t("app.name")}</h1>
        <p className="opacity-90 max-w-sm">{t("app.tagline")}</p>
      </div>
      <Link to="/" className="btn bg-white text-brand-700 w-full justify-center">
        {t("common.continue")}
      </Link>
    </div>
  );
}
