"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";

/** EN | AR. Keeps the current page: same pathname, other locale. Always reads EN | AR left to right. */
export function LangSwitcher() {
  const t = useTranslations("lang");
  const locale = useLocale();
  const pathname = usePathname();

  const names = { en: t("nameEn"), ar: t("nameAr") } as const;
  const labels = { en: t("en"), ar: t("ar") } as const;

  return (
    <div role="group" aria-label={t("label")} dir="ltr" className="flex items-center gap-3 text-ui font-semibold">
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center gap-3">
          {i > 0 && <span aria-hidden="true" className="h-3.5 w-px bg-line-strong" />}
          {/* Plain <a>: switching language is a full page load, because <html lang dir> and the
              no-flash head script belong to the document, not to a client-side transition. */}
          <a
            href={`/${l}${pathname === "/" ? "" : pathname}`}
            lang={l}
            hrefLang={l}
            aria-label={names[l]}
            aria-current={l === locale ? "true" : undefined}
            className={cn(
              "transition-colors duration-(--duration-base) ease-standard hover:text-fg",
              l === locale ? "text-fg" : "text-fg-muted",
            )}
          >
            {labels[l]}
          </a>
        </span>
      ))}
    </div>
  );
}
