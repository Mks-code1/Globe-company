"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Img } from "@/components/img";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { RevealText } from "@/components/motion/reveal-text";
import { Arrow } from "@/components/ui/arrow";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PlayButton } from "@/components/ui/play-button";
import { gsap, markMotionRan, matchMedia, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { DISTANCE, DURATION, GSAP_EASE, INTERACTION, MQ, STAGGER } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { VideoDialog } from "./video-dialog";

/**
 * Home hero (approved mockup): full-bleed slider with a static headline on top.
 *   <Hero slides={home.hero.slides} video={home.hero.video} />
 * - 4 slides crossfade; the active one settles from scale 1.12 to 1. Autoplay every
 *   INTERACTION.heroSlideSeconds, paused on hover/focus, never under reduced motion. Set it to 0 to disable.
 * - Counter "01 / 04" + arrows; the headline, buttons and scroll cue reveal on load.
 * - On scroll the media drifts 15% and the content fades (scrub).
 * - The element carries `data-hero`: the header turns solid once the hero has scrolled past.
 * Height: 100svh minus the services strip, so hero + strip fill the first screen.
 */
type Slide = { src: string; alt: string; objectPosition?: string };

const pad = (n: number) => String(n).padStart(2, "0");

export function Hero({ slides, video }: { slides: Slide[]; video?: { src: string; poster?: string } }) {
  const t = useTranslations("home.hero");
  const total = slides.length;

  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const previous = useRef(0);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(false);

  const go = useCallback((step: 1 | -1) => setIndex((i) => (i + step + total) % total), [total]);

  // Autoplay only with motion allowed, and only while the tab is visible and nothing is hovered/focused.
  useEffect(() => {
    const mq = window.matchMedia(MQ.motionOK);
    const update = () => setAutoplay(mq.matches && INTERACTION.heroSlideSeconds > 0);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!autoplay || paused || total < 2) return;
    const id = window.setTimeout(() => {
      if (!document.hidden) go(1);
    }, INTERACTION.heroSlideSeconds * 1000);
    return () => window.clearTimeout(id);
  }, [autoplay, paused, index, total, go]);

  // Slide change: crossfade, and the incoming image settles from 1.12 to 1.
  useGSAP(
    () => {
      const from = previous.current;
      previous.current = index;
      const next = slideRefs.current[index];
      const prev = slideRefs.current[from];
      if (!next) return;

      const mm = matchMedia(
        {
          motionOK: () => {
            if (from === index) {
              // first paint: just the settle
              gsap.fromTo(next.querySelector("img"), { scale: DISTANCE.heroScaleFrom }, { scale: 1, duration: DURATION.hero, ease: GSAP_EASE.expo });
              return;
            }
            gsap.set(next, { zIndex: 2 });
            gsap.fromTo(next, { opacity: 0 }, { opacity: 1, duration: DURATION.image, ease: GSAP_EASE.inOut });
            gsap.fromTo(next.querySelector("img"), { scale: DISTANCE.heroScaleFrom }, { scale: 1, duration: DURATION.hero, ease: GSAP_EASE.expo });
            if (prev) gsap.to(prev, { opacity: 0, duration: DURATION.image, ease: GSAP_EASE.inOut, delay: 0.05, onComplete: () => gsap.set(prev, { zIndex: 1 }) });
          },
          reduced: () => {
            slideRefs.current.forEach((el, i) => el && gsap.set(el, { opacity: i === index ? 1 : 0 }));
          },
        },
        root.current,
      );
      return () => mm.revert();
    },
    { dependencies: [index], scope: root, revertOnUpdate: false },
  );

  // Entrance + scroll-out, once.
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = matchMedia(
        {
          motionOK: () => {
            const items = gsap.utils.toArray<HTMLElement>("[data-hero-item]", el);
            gsap.set(items, { opacity: 1 });
            gsap.from(items, {
              opacity: 0,
              y: DISTANCE.reveal * 0.75,
              duration: DURATION.reveal,
              ease: GSAP_EASE.expo,
              stagger: STAGGER.cards,
              delay: 0.35,
            });
            markMotionRan();

            if (media.current && content.current) {
              gsap.to(media.current, {
                yPercent: DISTANCE.heroDriftPercent,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
              });
              gsap.to(content.current, {
                opacity: 0,
                ease: "none",
                scrollTrigger: { trigger: el, start: "top top", end: "70% top", scrub: true },
              });
            }
          },
        },
        el,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  useEffect(() => () => ScrollTrigger.refresh(), []);

  return (
    <section
      ref={root}
      data-hero
      aria-roledescription="carousel"
      aria-label={t("label")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate h-[calc(100svh-12.5rem)] min-h-[36rem] overflow-hidden bg-bg"
    >
      {/* Media */}
      <div ref={media} className="absolute inset-0 -z-10">
        {slides.map((slide, i) => (
          <div
            key={i}
            ref={(el) => {
              slideRefs.current[i] = el;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={t("slide", { current: i + 1, total })}
            aria-hidden={i !== index}
            className="absolute inset-0"
            style={{ opacity: i === 0 ? 1 : 0, zIndex: i === 0 ? 2 : 1 }}
          >
            <Img
              src={slide.src}
              alt={slide.alt}
              fill
              priority={i === 0}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: slide.objectPosition }}
            />
          </div>
        ))}
        <div aria-hidden="true" className="absolute inset-0 z-10 bg-(image:--overlay-hero)" />
        <div aria-hidden="true" className="absolute inset-0 z-10 bg-(image:--overlay-hero-side)" />
      </div>

      {/* Content */}
      <div
        ref={content}
        className="flex h-full flex-col justify-center px-(--gutter-wide) pt-[clamp(5rem,9.4vw,9.5rem)] pb-[clamp(4rem,5vw,6rem)]"
      >
        <div data-hero-item data-reveal>
          <Eyebrow ruleClassName="h-0.5 w-11" gapClassName="gap-9">
            {t("eyebrow")}
          </Eyebrow>
        </div>

        <RevealText
          as="h1"
          trigger="load"
          delay={0.2}
          className="mt-2.5 max-w-(--hero-title-max) text-hero font-bold text-fg"
        >
          {t("titleStart")} <span className="text-accent-display">{t("titleAccent")}</span>
        </RevealText>

        <div data-hero-item data-reveal className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-5">
          <MagneticButton>
            <Button href="/projects" arrow>
              {t("explore")}
            </Button>
          </MagneticButton>
          <VideoDialog video={video}>{(open) => <PlayButton onClick={open}>{t("watch")}</PlayButton>}</VideoDialog>
        </div>
      </div>

      {/* Scroll cue (bottom start) */}
      <div data-hero-item data-reveal className="absolute bottom-0 start-(--gutter-wide) hidden sm:block">
        <a href="#after-hero" className="group flex items-center gap-5 text-ui text-fg">
          <span aria-hidden="true" className="relative flex h-9 w-5 justify-center rounded-full border border-fg/80 pt-2">
            <span className="scroll-wheel block h-1.5 w-px bg-fg" />
          </span>
          <span className="transition-opacity duration-(--duration-base) group-hover:opacity-70">{t("scroll")}</span>
        </a>
        <span aria-hidden="true" className="ms-[0.6rem] mt-3 block h-7 w-px bg-line-strong" />
      </div>

      {/* Counter + arrows (bottom end) */}
      <div
        data-hero-item
        data-reveal
        className="absolute bottom-[clamp(1rem,2.1vw,2.5rem)] end-(--gutter-wide) flex items-center gap-[clamp(1.5rem,3vw,3.5rem)]"
      >
        <p aria-live={autoplay && !paused ? "off" : "polite"} className="flex items-baseline gap-2 text-fg">
          <bdi dir="ltr" className="text-ui font-bold">
            {pad(index + 1)}
          </bdi>
          <bdi dir="ltr" className="text-small text-fg-muted">
            / {pad(total)}
          </bdi>
        </p>
        <div className="flex items-center gap-2">
          {([-1, 1] as const).map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => go(step)}
              aria-label={step === 1 ? t("next") : t("previous")}
              className={cn(
                "group flex size-10 items-center justify-center text-fg transition-transform duration-(--duration-base) ease-expo active:scale-90",
                step === 1 ? "ltr:hover:translate-x-1 rtl:hover:-translate-x-1" : "ltr:hover:-translate-x-1 rtl:hover:translate-x-1",
              )}
            >
              {/* "next" points toward the inline end, "previous" toward the inline start (mirrors in RTL). */}
              <Arrow className={cn("size-6", step === -1 && "-scale-x-100 rtl:scale-x-100")} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
