export type SiteLocale = "zh" | "en";

export const LOCALE_COOKIE_NAME = "eof_lang";

export function normalizeLocale(raw?: string | null): SiteLocale {
  return raw === "en" ? "en" : "zh";
}

export function t(locale: SiteLocale, zh: string, en: string): string {
  return locale === "en" ? en : zh;
}
