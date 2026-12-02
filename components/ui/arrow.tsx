import { cn } from "@/lib/cn";

/** Arrow that points toward the inline end: it mirrors automatically in RTL. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={cn("size-4 shrink-0 rtl:-scale-x-100", className)}
    >
      <path d="M1 8h14M9 2l6 6-6 6" />
    </svg>
  );
}
