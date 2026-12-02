import { getTranslations } from "next-intl/server";
import { Img } from "@/components/img";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";
import type { Home } from "@/content/schema";

/**
 * Services strip under the hero (approved mockup): eyebrow + title, four service cells with their
 * icons, and the "Trusted Partner" statement with a faint G watermark.
 *   <ServicesStrip services={home.services} />
 * The icons are TEMPORARY rasters cut from the mockup (content/home.json): replace the files
 * (SVG recommended) and keep the data shape. Server component.
 */
export async function ServicesStrip({ services }: { services: Home["services"] }) {
  const t = await getTranslations("home.services");

  return (
    <section
      id="after-hero"
      aria-labelledby="services-strip-title"
      className="relative isolate overflow-hidden bg-bg-raised"
    >
      <div className="mx-auto flex max-w-[120rem] flex-col lg:min-h-[12.5rem] lg:flex-row lg:items-stretch">
        {/* Eyebrow + title */}
        <div className="flex flex-col justify-center px-(--gutter-wide) py-10 lg:flex-1 lg:ps-[6.2vw] lg:pe-8">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          {/* The title lines up with the eyebrow text (rule 56px + gap 20px), as in the mockup. */}
          <h2 id="services-strip-title" className="mt-4 max-w-[12.5em] text-title font-medium text-fg lg:ps-[4.75rem] lg:max-w-[calc(12.5em+4.75rem)]">
            {t("title")}
          </h2>
        </div>

        {/* Services */}
        <ul className="grid grid-cols-2 border-t border-line lg:flex lg:border-t-0">
          {services.map((service) => (
            <li key={service.key} className="border-b border-line lg:border-b-0 lg:border-s">
              <Link
                href="/services"
                className="group flex h-full flex-col items-center justify-center gap-5 px-6 py-8 lg:w-[10.5rem] lg:px-3 lg:py-0"
              >
                <Img
                  src={service.icon}
                  alt=""
                  decorative
                  width={service.width}
                  height={service.height}
                  sizes="4rem"
                  className="h-auto w-14 transition-transform duration-(--duration-base) ease-expo group-hover:-translate-y-1"
                />
                <span className="text-center text-ui text-fg transition-colors duration-(--duration-base) ease-standard group-hover:text-accent-text">
                  {t(service.key)}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Trusted partner */}
        <div className="flex items-center border-t border-line-strong px-(--gutter-wide) py-10 lg:ms-[3.5rem] lg:w-[min(24.5%,26rem)] lg:border-s lg:border-t-0 lg:px-8 lg:ps-0">
          <div className="flex items-center gap-6 lg:ps-8">
            <span aria-hidden="true" className="block h-16 w-[3px] shrink-0 bg-accent" />
            <p className="text-lead leading-snug">
              <span className="block text-fg-muted">{t("trustedLine1")}</span>
              <span className="block text-fg">{t("trustedLine2")}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Watermark */}
      <Img
        src="/images/hero/g-watermark.png"
        alt=""
        decorative
        width={500}
        height={540}
        sizes="24rem"
        className="pointer-events-none absolute -bottom-[45%] -end-[7%] -z-10 hidden h-[170%] w-auto opacity-[0.07] lg:block"
      />
    </section>
  );
}
