import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { Arrow } from "./arrow";

/**
 * Button: one component, three variants, flat and sharp (no radius, no shadow).
 *   <Button href="/projects" arrow>Explore Our Projects</Button>        primary link
 *   <Button variant="secondary" onClick={...}>Cancel</Button>           real <button>
 *   <Button variant="link" href="/projects">All projects</Button>
 * - primary:   red; on hover a white fill sweeps in from the inline start and the label turns dark.
 * - secondary: 1px outline; on hover a red fill sweeps in.
 * - link:      text + arrow; a red rule extends from the inline start.
 * All variants: the arrow slides 8px toward the inline end on hover/focus (RTL-mirrored), a quick
 * press scale on :active, and the same focus ring as the rest of the site.
 * `arrow` adds the arrow to primary/secondary; the link variant always has it.
 * Pass `href` for navigation (locale-aware Link); omit it for a <button>.
 */
type Variant = "primary" | "secondary" | "link";

type Common = {
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

type AsLink = Common & { href: string } & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;
type AsButton = Common & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">;

export type ButtonProps = AsLink | AsButton;

const base =
  "group relative isolate inline-flex items-center justify-center gap-3.5 overflow-hidden text-ui font-semibold transition-[color,border-color,transform] duration-(--duration-base) ease-standard active:scale-[0.98]";

// The fill that sweeps in behind the label.
const sweep =
  "absolute inset-0 -z-10 scale-x-0 transition-transform duration-(--duration-slow) ease-expo group-hover:scale-x-100 group-focus-visible:scale-x-100 ltr:origin-left rtl:origin-right";

const variants: Record<Variant, string> = {
  primary: "h-13 bg-accent px-5 text-on-accent hover:text-bg focus-visible:text-bg",
  secondary:
    "h-13 border border-line-strong px-5 text-fg hover:border-accent hover:text-on-accent focus-visible:text-on-accent",
  link: "pb-2 text-fg",
};

export function Button(props: ButtonProps) {
  const { variant = "primary", arrow, className, children, ...rest } = props;
  const showArrow = arrow || variant === "link";

  const content = (
    <>
      {variant === "primary" && <span aria-hidden="true" className={cn(sweep, "bg-fg")} />}
      {variant === "secondary" && <span aria-hidden="true" className={cn(sweep, "bg-accent")} />}
      <span>{children}</span>
      {showArrow && (
        <Arrow
          className={cn(
            "transition-transform duration-(--duration-base) ease-expo",
            // 8px nudge toward the inline end (DISTANCE.nudge)
            "ltr:group-hover:translate-x-2 rtl:group-hover:-translate-x-2 ltr:group-focus-visible:translate-x-2 rtl:group-focus-visible:-translate-x-2",
          )}
        />
      )}
      {variant === "link" && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 scale-x-0 bg-accent transition-transform duration-(--duration-base) ease-standard group-hover:scale-x-100 group-focus-visible:scale-x-100 ltr:origin-left rtl:origin-right"
        />
      )}
    </>
  );

  const classes = cn(base, variants[variant], className);

  if ("href" in rest && rest.href !== undefined) {
    const { href, ...linkProps } = rest as Omit<AsLink, keyof Common>;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {content}
      </Link>
    );
  }

  const buttonProps = rest as Omit<AsButton, keyof Common>;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
