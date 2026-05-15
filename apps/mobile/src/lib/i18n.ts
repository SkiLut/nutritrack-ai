import { translate, type TranslationKey } from "@nutritrack/shared";
import { useAuthStore } from "../state/auth";

export function useT(): (key: TranslationKey) => string {
  const locale = useAuthStore((s) => s.locale);
  return (key) => translate(locale, key);
}
