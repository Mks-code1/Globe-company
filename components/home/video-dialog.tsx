"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import { useState, type MouseEvent, type ReactNode } from "react";
import { useSmoothScroll } from "@/components/providers/smooth-scroll";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/**
 * "Watch Our Work" dialog. With a video it plays it; without one (no video file supplied yet)
 * it says so instead of showing anything made up.
 *   <VideoDialog video={home.hero.video}>{(open) => <PlayButton onClick={open}>...</PlayButton>}</VideoDialog>
 */
type Props = {
  video?: { src: string; poster?: string };
  /** Call `open(event)` from the click handler so focus can return to the button on close. */
  children: (open: (event: MouseEvent<HTMLElement>) => void) => ReactNode;
};


export function VideoDialog({ video, children }: Props) {
  const t = useTranslations("home.hero");
  const { stop, start } = useSmoothScroll();
  const [isOpen, setIsOpen] = useState(false);
  const [opener, setOpener] = useState<HTMLElement | null>(null);

  const change = (next: boolean) => {
    setIsOpen(next);
    if (next) stop();
    else start();
  };

  // No Dialog.Trigger here, so remember the opener to give focus back to it on close.
  const openDialog = (el?: HTMLElement | null) => {
    setOpener(el ?? null);
    change(true);
  };

  return (
    <>
      {children((event) => openDialog(event.currentTarget))}
      <Dialog open={isOpen} onOpenChange={change}>
        <DialogContent
          className="w-[min(92vw,64rem)] p-0"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener?.focus();
          }}
        >
          <DialogTitle className="sr-only">{t("videoTitle")}</DialogTitle>
          {video ? (
            <>
              <DialogDescription className="sr-only">{t("videoTitle")}</DialogDescription>
              <video className="aspect-video w-full bg-black" src={video.src} poster={video.poster} controls playsInline autoPlay />
            </>
          ) : (
            <DialogPrimitive.Description className="px-8 py-16 text-center text-lead text-fg-muted">
              {t("videoSoon")}
            </DialogPrimitive.Description>
          )}
          <DialogClose className="absolute end-3 top-3 flex size-11 items-center justify-center border border-line-strong bg-bg-raised text-fg transition-colors duration-(--duration-base) ease-standard hover:bg-fg hover:text-bg">
            <span className="sr-only">{t("videoClose")}</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
              <path d="M2 2l12 12M14 2 2 14" />
            </svg>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
