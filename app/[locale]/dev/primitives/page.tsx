import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Img } from "@/components/img";
import { CursorLabel } from "@/components/motion/cursor-label";
import { Lightbox, type LightboxItem } from "@/components/motion/lightbox";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { Marquee } from "@/components/motion/marquee";
import { Parallax } from "@/components/motion/parallax";
import { RevealImage } from "@/components/motion/reveal-image";
import { RevealText } from "@/components/motion/reveal-text";
import { SectionHeader } from "@/components/motion/section-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { requireLocale } from "@/i18n/params";

// DEV HARNESS: removed in Prompt 08. Not reachable in production builds, noindex,
// and deliberately absent from app/sitemap.ts.
export const metadata: Metadata = { robots: { index: false, follow: false } };

const THEMES = ["dark", "light"] as const;
const LANGS = ["en", "ar"] as const;
type Theme = (typeof THEMES)[number];
type Lang = (typeof LANGS)[number];

/** Sample copy per language (dev only): the Arabic block must contain real Arabic to test RTL splitting. */
const SAMPLES: Record<Lang, { heading: string; body: string; eyebrow: string; title: string; marquee: string[] }> = {
  en: {
    heading: "Building Your Vision, where Dreams Turn into Structures.",
    body: "Steel, concrete and cladding, delivered with precision across the Kingdom. A longer paragraph so the reveal has several lines to split and stagger when the text wraps.",
    eyebrow: "Our Work",
    title: "Selected projects",
    marquee: ["Steel", "Concrete", "Cladding", "Aluminum"],
  },
  ar: {
    heading: "نبني رؤيتك، حيث تتحول الأحلام إلى منشآت.",
    body: "هياكل الصلب والخرسانة والكسوة، تُنفَّذ بدقة في أنحاء المملكة. فقرة أطول قليلاً ليكون للكشف عدة أسطر تُقسَّم وتتتابع عند التفاف النص.",
    eyebrow: "أعمالنا",
    title: "مشاريع مختارة",
    marquee: ["الصلب", "الخرسانة", "الكسوة", "الألمنيوم"],
  },
};

const IMAGES: LightboxItem[] = [
  { src: "/images/dev/sample-1.jpg", alt: "Dev placeholder 1, 1200 by 800", width: 1200, height: 800 },
  { src: "/images/dev/sample-2.jpg", alt: "Dev placeholder 2, 800 by 1000", width: 800, height: 1000 },
  { src: "/images/dev/sample-3.jpg", alt: "Dev placeholder 3, 1000 by 700", width: 1000, height: 700 },
  { src: "/images/dev/sample-4.jpg", alt: "Dev placeholder 4, 1400 by 900", width: 1400, height: 900 },
];

type Labels = Record<string, string>;

function Block({ theme, lang, labels }: { theme: Theme; lang: Lang; labels: Labels }) {
  const s = SAMPLES[lang];
  const caption = "mb-4 text-eyebrow font-semibold text-fg-muted";

  return (
    <section
      data-theme={theme}
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="border-t border-line bg-bg py-(--section-y) text-fg"
    >
      <div className="mx-auto flex max-w-(--container-max) flex-col gap-24 px-(--gutter)">
        <p className="text-h4 font-semibold">
          {theme === "dark" ? labels.themeDark : labels.themeLight} · {lang === "en" ? labels.langEn : labels.langAr}
        </p>

        <div>
          <p className={caption}>{labels.sectionHeader}</p>
          <SectionHeader locale={lang} eyebrow={s.eyebrow} title={s.title} />
        </div>

        <div>
          <p className={caption}>{labels.revealText}</p>
          <RevealText as="h2" locale={lang} className="max-w-(--hero-title-max) text-display font-bold">
            {s.heading}
          </RevealText>
          <RevealText as="p" locale={lang} className="mt-8 max-w-(--container-text) text-lead text-fg-muted">
            {s.body}
          </RevealText>
        </div>

        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <p className={caption}>{labels.revealImage}</p>
            <RevealImage
              src={IMAGES[0].src}
              alt={IMAGES[0].alt}
              width={IMAGES[0].width}
              height={IMAGES[0].height}
              sizes="(min-width: 768px) 45vw, 100vw"
              className="h-auto w-full"
            />
          </div>
          <div>
            <p className={caption}>{labels.parallax}</p>
            <Parallax className="aspect-[4/3]">
              <Img src={IMAGES[2].src} alt={IMAGES[2].alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
            </Parallax>
          </div>
        </div>

        <div>
          <p className={caption}>{labels.marquee}</p>
          <Marquee className="border-y border-line py-8 text-h2 font-semibold" durationSeconds={20}>
            {s.marquee.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </Marquee>
        </div>

        <div>
          <p className={caption}>{labels.buttons}</p>
          <div className="flex flex-wrap items-center gap-6">
            <MagneticButton>
              <Button arrow>{labels.primary}</Button>
            </MagneticButton>
            <Button variant="secondary" arrow>
              {labels.secondary}
            </Button>
            <Button variant="link" href="/projects">
              {labels.link}
            </Button>
          </div>
          <p className="mt-3 text-small text-fg-muted">{labels.magnetic}</p>
        </div>

        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <p className={caption}>{labels.cursorLabel}</p>
            <CursorLabel>
              <a href="#main" aria-label={IMAGES[1].alt} className="block overflow-hidden">
                <Img src={IMAGES[3].src} alt={IMAGES[3].alt} width={IMAGES[3].width} height={IMAGES[3].height} sizes="45vw" className="h-auto w-full" />
              </a>
            </CursorLabel>
            <p className="mt-3 text-small text-fg-muted">{labels.hoverMe}</p>
          </div>
          <div>
            <p className={caption}>{labels.lightbox}</p>
            <Lightbox locale={lang} items={IMAGES} className="grid grid-cols-2 items-start gap-4" sizes="25vw" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function PrimitivesPage({ params }: PageProps<"/[locale]/dev/primitives">) {
  // Dev only: not reachable in production builds.
  if (process.env.NODE_ENV === "production") notFound();

  const locale = await requireLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "dev" });

  const labels: Labels = Object.fromEntries(
    [
      "themeDark", "themeLight", "langEn", "langAr", "revealText", "revealImage", "parallax", "marquee",
      "magnetic", "cursorLabel", "sectionHeader", "lightbox", "buttons", "primary", "secondary", "link", "hoverMe",
    ].map((k) => [k, t(k as "themeDark")]),
  );

  return (
    <main id="main" tabIndex={-1}>
      <div className="mx-auto max-w-(--container-max) px-(--gutter) pt-(--section-y) pb-16">
        <h1 className="text-h2 font-semibold">{t("primitivesTitle")}</h1>
        <p className="mt-4 max-w-(--container-text) text-fg-muted">{t("intro")}</p>
        <p className="mt-2 max-w-(--container-text) text-small text-fg-muted">{t("pageEnterNote")}</p>
      </div>

      {THEMES.flatMap((theme) =>
        LANGS.map((lang) => <Block key={`${theme}-${lang}`} theme={theme} lang={lang} labels={labels} />),
      )}

      <section className="border-t border-line py-(--section-y)">
        <div className="mx-auto grid max-w-(--container-max) gap-12 px-(--gutter) md:grid-cols-2">
          <div>
            <p className="mb-4 text-eyebrow font-semibold text-fg-muted">{t("dialog")}</p>
            <Dialog>
              <DialogTrigger className="bg-accent px-8 py-4 font-bold text-on-accent">{t("openDialog")}</DialogTrigger>
              <DialogContent>
                <DialogTitle>{t("dialogTitle")}</DialogTitle>
                <DialogDescription>{t("dialogDescription")}</DialogDescription>
                <DialogClose className="mt-8 border border-line-strong px-8 py-4 font-bold">{t("closeDialog")}</DialogClose>
              </DialogContent>
            </Dialog>
          </div>
          <div>
            <p className="mb-4 text-eyebrow font-semibold text-fg-muted">{t("accordion")}</p>
            <Accordion type="single" collapsible>
              <AccordionItem value="q1">
                <AccordionTrigger>{t("accordionQ1")}</AccordionTrigger>
                <AccordionContent>{t("accordionA1")}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="q2">
                <AccordionTrigger>{t("accordionQ2")}</AccordionTrigger>
                <AccordionContent>{t("accordionA2")}</AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>
    </main>
  );
}
