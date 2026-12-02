"use client";

import { useLocale } from "next-intl";

/**
 * The language of the text a primitive is animating. Defaults to the page locale.
 * Pass `locale` explicitly only when a block is rendered in the other language
 * (the dev harness shows English and Arabic side by side).
 */
export function useTextLocale(override?: string) {
  const pageLocale = useLocale();
  const locale = override ?? pageLocale;
  return { locale, isArabic: locale === "ar" };
}
