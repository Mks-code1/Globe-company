import { getTranslations } from "next-intl/server";

/** First focusable element on every page: jumps to <main id="main">. */
export async function SkipLink() {
  const t = await getTranslations("nav");
  return (
    <a
      href="#main"
      className="fixed start-(--gutter) top-4 z-(--z-menu) -translate-y-24 bg-accent px-6 py-3 font-bold text-on-accent focus:translate-y-0"
    >
      {t("skip")}
    </a>
  );
}
