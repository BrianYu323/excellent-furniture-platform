import type { AstroCookies } from "astro";
import { LOCALE_COOKIE_NAME, normalizeLocale, type SiteLocale } from "./i18n";

export function getServerLocale(cookies?: AstroCookies): SiteLocale {
  try {
    return normalizeLocale(cookies?.get(LOCALE_COOKIE_NAME)?.value);
  } catch {
    return "zh";
  }
}
