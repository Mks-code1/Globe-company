"use client";

import { useRef, type ElementType } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "@/components/ui/eyebrow";
import { gsap, markMotionRan, matchMedia, useGSAP } from "@/lib/gsap";
import { GSAP_EASE, INTERACTION, SCROLL } from "@/lib/motion";
import { useTextLocale } from "@/lib/use-text-locale";

/**
 * SectionHeader: optional eyebrow + <h2> + the red base bar that grows from 0 to its width (0.6 s).
 *   <SectionHeader eyebrow="Our Work" title="Selected projects" />
 * - The eyebrow is the <Eyebrow> primitive: a short red rule + uppercase tracked text
 *   (Arabic: no uppercase, no tracking).
 * - The bar grows from the inline start. Under reduced motion it is simply drawn.
 * - `as` changes the heading level (default h2); `onLight` is not needed: colours follow data-theme.
 */
type Props = {
  title: string;
  eyebrow?: string;
  as?: ElementType;
  className?: string;
  /** Language of this text if it differs from the page locale. */
  locale?: string;
};

export function SectionHeader({ title, eyebrow, as: Heading = "h2", className, locale }: Props) {
  const { isArabic } = useTextLocale(locale);
  const bar = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = bar.current;
      if (!el) return;
      const mm = matchMedia(
        {
          motionOK: () => {
            gsap.fromTo(
              el,
              { scaleX: 0, opacity: 1 },
              {
                scaleX: 1,
                duration: INTERACTION.ruleGrow,
                ease: GSAP_EASE.expo,
                scrollTrigger: { trigger: el, start: SCROLL.enter, once: true },
              },
            );
            markMotionRan();
          },
        },
        el,
      );
      return () => mm.revert();
    },
    { scope: bar },
  );

  return (
    <header className={cn("max-w-(--container-text)", className)} {...(locale ? { lang: locale, dir: isArabic ? "rtl" : "ltr" } : {})}>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <Heading className="text-h2 font-semibold text-fg">{title}</Heading>
      <span
        ref={bar}
        data-reveal
        aria-hidden="true"
        className="mt-6 block h-(--rule-accent-height) w-(--rule-accent-width) bg-accent ltr:origin-left rtl:origin-right"
      />
    </header>
  );
}
