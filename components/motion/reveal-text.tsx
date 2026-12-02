"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, markMotionRan, matchMedia, SplitText, useGSAP } from "@/lib/gsap";
import { DURATION, GSAP_EASE, SCROLL, STAGGER } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { useTextLocale } from "@/lib/use-text-locale";

/**
 * RevealText: line-by-line mask reveal (translateY 110% -> 0, 0.9 s, expo.out, 0.09 s stagger).
 *   <RevealText as="h1" className="text-display font-bold" trigger="load">Heading</RevealText>
 *   <RevealText as="p" className="text-lead">Paragraph that reveals on scroll.</RevealText>
 * - English splits by LINES. Arabic splits by WORDS (0.04 s stagger), never by characters,
 *   because that would break Arabic letter joining.
 * - trigger="scroll" (default) plays once when the text enters (top 80%); "load" plays right away.
 * - Under reduced motion nothing is split or hidden. Server HTML is fully visible; the element is
 *   only hidden by tokens.css under html[data-motion="ok"] until it is revealed.
 * - Pass plain text as children (it is split into lines/words).
 */
type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  trigger?: "load" | "scroll";
  /** Seconds. */
  delay?: number;
  /** Language of this text if it differs from the page locale. */
  locale?: string;
};

export function RevealText({ as: Tag = "div", children, className, trigger = "scroll", delay = 0, locale }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { isArabic } = useTextLocale(locale);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = matchMedia(
        {
          motionOK: () => {
            const unit = isArabic ? "words" : "lines";

            SplitText.create(el, {
              type: unit,
              mask: unit,
              autoSplit: true, // re-splits on resize and after fonts load
              onSplit: (self) => {
                const tween = gsap.from(self[unit], {
                  yPercent: 110,
                  duration: DURATION.reveal,
                  ease: GSAP_EASE.expo,
                  stagger: isArabic ? STAGGER.words : STAGGER.lines,
                  delay,
                  scrollTrigger:
                    trigger === "scroll" ? { trigger: el, start: SCROLL.enterText, once: true } : undefined,
                });
                // The words/lines are now hidden by GSAP itself, so the container can show.
                gsap.set(el, { opacity: 1 });
                markMotionRan();
                return tween;
              },
            });
          },
        },
        el,
      );

      return () => mm.revert();
    },
    { scope: ref, dependencies: [isArabic, trigger, delay] },
  );

  return (
    <Tag ref={ref} data-reveal className={cn(className)} {...(locale ? { lang: locale } : {})}>
      {children}
    </Tag>
  );
}
