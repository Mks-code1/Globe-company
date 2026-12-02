import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NAV_ITEMS } from "@/lib/nav";
import { site } from "@/content";

/** Global footer: address, PO box, Instagram, main nav, copyright. */
export async function Footer() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");

  const heading = "text-eyebrow font-semibold text-fg";
  const link = "text-fg-muted transition-colors duration-(--duration-base) ease-standard hover:text-fg";

  return (
    <footer className="bg-bg-raised text-fg">
      <div className="mx-auto grid max-w-(--container-max) gap-12 px-(--gutter) py-(--section-y) sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <h2 className={heading}>{t("address")}</h2>
          <address className="mt-4 not-italic text-fg-muted">{site.address}</address>
          <p className="mt-4 text-fg-muted">{site.poBox}</p>
          <p className="mt-8">
            <a
              href={site.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              {t("instagram")}
            </a>
          </p>
        </div>

        <nav aria-label={t("navLabel")}>
          <h2 className={heading}>{t("navigate")}</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {NAV_ITEMS.map(({ key, href }) => (
              <li key={key}>
                <Link href={href} className={link}>
                  {nav(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <p className="mx-auto max-w-(--container-max) px-(--gutter) py-6 text-small text-fg-muted">
          {site.copyright}
        </p>
      </div>
    </footer>
  );
}
