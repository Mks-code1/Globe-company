"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, LazyMotion, m, type PanInfo } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Img } from "@/components/img";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import { cn } from "@/lib/cn";
import { DURATION, INTERACTION } from "@/lib/motion";
import { motionEase } from "@/lib/motion-ease";
import { useTextLocale } from "@/lib/use-text-locale";

/**
 * Lightbox: a thumbnail grid that opens a full-screen viewer.
 *   <Lightbox items={[{ src, alt, width, height }, ...]} className="grid grid-cols-2 gap-4 md:grid-cols-4" />
 * - Shared-element transition: the thumbnail flies into the viewer (Motion layoutId) and back.
 * - Radix Dialog gives the focus trap, Escape and focus restore to the thumbnail.
 * - Arrow keys (they follow the reading direction in RTL), swipe (pan), prev/next buttons (44x44),
 *   counter "3 / 11". The image is shown at its natural size and never upscaled.
 * - lenis.stop() on open, lenis.start() on close.
 * - width/height are the image's natural size in pixels (required, to avoid layout shift and upscaling).
 * - Layout and pan animations need Motion's larger feature set, so it is loaded lazily here only.
 */
export type LightboxItem = { src: string; alt: string; width: number; height: number };

type Props = {
  items: LightboxItem[];
  /** Classes for the thumbnail list (the grid). */
  className?: string;
  /** `sizes` for the thumbnails. */
  sizes?: string;
  /** Language of the surrounding text if it differs from the page locale (reading direction). */
  locale?: string;
};

const loadMax = () => import("motion/react").then((mod) => mod.domMax);
const fade = { duration: DURATION.base, ease: motionEase.standard };

const controlClass =
  "flex size-11 items-center justify-center border border-line-strong bg-bg-raised text-fg shadow-overlay transition-colors duration-(--duration-base) ease-standard hover:bg-fg hover:text-bg";

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={cn("size-4", flip && "-scale-x-100")}
    >
      <path d="M10 2 4 8l6 6" />
    </svg>
  );
}

export function Lightbox({ items, className, sizes = "(min-width: 1024px) 25vw, 50vw", locale }: Props) {
  const t = useTranslations("lightbox");
  const uid = useId();
  const { stop, start } = useSmoothScroll();
  const { isArabic } = useTextLocale(locale);

  const openerRef = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [openedFrom, setOpenedFrom] = useState<number | null>(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    stop();
    return () => start();
  }, [open, stop, start]);

  const total = items.length;
  const go = useCallback(
    (step: 1 | -1) => setIndex((i) => (i === null ? i : (i + step + total) % total)),
    [total],
  );

  // Reading direction: in RTL "forward" is toward the left.
  const forwardKey = isArabic ? "ArrowLeft" : "ArrowRight";
  const backKey = isArabic ? "ArrowRight" : "ArrowLeft";

  const onKeyDown = (e: KeyboardEvent) => {
    if (total < 2) return;
    if (e.key === forwardKey) {
      e.preventDefault();
      go(1);
    } else if (e.key === backKey) {
      e.preventDefault();
      go(-1);
    }
  };

  const onPanEnd = (_: unknown, info: PanInfo) => {
    const { x, y } = info.offset;
    if (total < 2 || Math.abs(x) < INTERACTION.swipePx || Math.abs(x) < Math.abs(y)) return;
    // Swiping against the reading direction goes forward.
    const forward = isArabic ? x > 0 : x < 0;
    go(forward ? 1 : -1);
  };

  const current = index !== null ? items[index] : null;
  const shared = index !== null && index === openedFrom;
  const layoutId = (i: number) => `${uid}-${i}`;

  return (
    <LazyMotion features={loadMax}>
      <ul className={cn("list-none", className)}>
        {items.map((item, i) => (
          <li key={item.src}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                setOpenedFrom(i);
                setIndex(i);
              }}
              className="block w-full text-start"
            >
              <m.div
                layoutId={layoutId(i)}
                className="overflow-hidden bg-bg-raised"
                style={{ aspectRatio: `${item.width} / ${item.height}` }}
              >
                <Img src={item.src} alt={item.alt} width={item.width} height={item.height} sizes={sizes} draggable={false} className="h-full w-full object-cover" />
              </m.div>
            </button>
          </li>
        ))}
      </ul>

      <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && setIndex(null)}>
        <AnimatePresence>
          {current && index !== null && (
            <DialogPrimitive.Portal forceMount>
              <DialogPrimitive.Overlay asChild forceMount>
                <m.div
                  className="fixed inset-0 z-(--z-lightbox) bg-scrim"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                />
              </DialogPrimitive.Overlay>

              <DialogPrimitive.Content
                forceMount
                onKeyDown={onKeyDown}
                // No Dialog.Trigger here, so Radix cannot restore focus itself: send it back to the thumbnail.
                onCloseAutoFocus={(e) => {
                  e.preventDefault();
                  openerRef.current?.focus();
                }}
                className="fixed inset-0 z-(--z-lightbox) flex items-center justify-center outline-none"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setIndex(null);
                }}
              >
                <DialogPrimitive.Title className="sr-only">{t("title")}</DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">{current.alt}</DialogPrimitive.Description>

                <m.div
                  key={index}
                  layoutId={shared ? layoutId(index) : undefined}
                  initial={shared ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={fade}
                  onPanEnd={onPanEnd}
                  className="touch-pan-y"
                >
                  <Img
                    src={current.src}
                    alt={current.alt}
                    width={current.width}
                    height={current.height}
                    sizes={`${current.width}px`}
                    quality={90}
                    draggable={false}
                    className="h-auto max-h-[80svh] w-auto max-w-[calc(100vw-2*var(--gutter))] select-none"
                  />
                </m.div>

                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-(--gutter)">
                  <p aria-live="polite" className="pointer-events-auto bg-bg-raised px-4 py-3 text-small font-semibold text-fg">
                    <bdi dir="ltr">{t("counter", { current: index + 1, total })}</bdi>
                  </p>
                  <DialogPrimitive.Close aria-label={t("close")} className={cn(controlClass, "pointer-events-auto")}>
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
                      <path d="M2 2l12 12M14 2 2 14" />
                    </svg>
                  </DialogPrimitive.Close>
                </div>

                {total > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label={t("previous")}
                      onClick={() => go(-1)}
                      className={cn(controlClass, "absolute start-(--gutter) top-1/2 -translate-y-1/2")}
                    >
                      {/* Points toward the inline start: mirrors in RTL. */}
                      <span className="rtl:-scale-x-100"><Chevron /></span>
                    </button>
                    <button
                      type="button"
                      aria-label={t("next")}
                      onClick={() => go(1)}
                      className={cn(controlClass, "absolute end-(--gutter) top-1/2 -translate-y-1/2")}
                    >
                      <span className="rtl:-scale-x-100"><Chevron flip /></span>
                    </button>
                  </>
                )}
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          )}
        </AnimatePresence>
      </DialogPrimitive.Root>
    </LazyMotion>
  );
}
