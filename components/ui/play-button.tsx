import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * PlayButton: outlined circle with a play triangle + label ("Watch Our Work").
 *   <PlayButton onClick={...}>Watch Our Work</PlayButton>
 * The circle is the one deliberate round shape in the design (it is round in the approved mockup).
 * On hover the circle floods white and the triangle turns dark; the triangle nudges forward.
 */
export function PlayButton({ className, children, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "group inline-flex items-center gap-4 text-ui font-semibold text-fg transition-transform duration-(--duration-base) ease-standard active:scale-[0.98]",
        className,
      )}
      {...props}
    >
      <span className="relative isolate flex size-8 items-center justify-center overflow-hidden rounded-full border border-fg/80 transition-colors duration-(--duration-base) ease-standard group-hover:border-fg">
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 scale-0 rounded-full bg-fg transition-transform duration-(--duration-slow) ease-expo group-hover:scale-100 group-focus-visible:scale-100"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="size-3 translate-x-px fill-fg transition-[fill,transform] duration-(--duration-base) ease-standard group-hover:fill-bg group-focus-visible:fill-bg ltr:group-hover:translate-x-0.5 rtl:-scale-x-100"
        >
          <path d="M2 1.2v9.6L10.4 6z" />
        </svg>
      </span>
      <span>{children}</span>
    </button>
  );
}
