import { translate, type TranslationKey } from "@nutritrack/shared";
import { useUIStore } from "./store.js";

export function useT(): (key: TranslationKey) => string {
  const locale = useUIStore((s) => s.locale);
  return (key) => translate(locale, key);
}
