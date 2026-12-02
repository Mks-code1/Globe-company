import { setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/hero";
import { ServicesStrip } from "@/components/home/services-strip";
import { home } from "@/content";
import { requireLocale } from "@/i18n/params";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = await requireLocale(params);
  setRequestLocale(locale);

  return (
    <main id="main" tabIndex={-1}>
      <Hero slides={home.hero.slides} video={home.hero.video} />
      <ServicesStrip services={home.services} />
    </main>
  );
}
