"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { isActive, NAV_ITEMS } from "@/lib/nav";

/**
 * Horizontal navigation (lg and up). The current page is bold with a 2px red rule under it
 * (9px wider than the text on each side); other items grow the same rule on hover.
 */
export function DesktopNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("main")} className="hidden lg:block">
      <ul className="flex items-center gap-[clamp(1rem,3.6vw,3.75rem)] text-ui">
        {NAV_ITEMS.map(({ key, href }) => {
          const active = isActive(href, pathname);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative block py-2 font-medium text-fg transition-colors duration-(--duration-base) ease-standard",
                  "after:absolute after:inset-x-[-0.5625rem] after:bottom-[-0.375rem] after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-(--duration-base) after:ease-expo rtl:after:origin-right",
                  active ? "font-bold after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100 focus-visible:after:scale-x-100",
                )}
              >
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
