import { cookies } from "next/headers";
import { LOCALE_COOKIE_NAME, normalizeLocale, type SiteLocale } from "./i18n";

export async function getServerLocale(): Promise<SiteLocale> {
  try {
    const cookieStore = await cookies();
    return normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  } catch {
    return "zh";
  }
}
