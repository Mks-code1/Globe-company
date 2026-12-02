import type { MetadataRoute } from "next";
import { getProjects } from "@/content/projects";
import { routing } from "@/i18n/routing";

// Set NEXT_PUBLIC_SITE_URL in production. The fallback is the company's current domain.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://globe-company.com").replace(/\/$/, "");

// Public routes only. /dev/primitives is intentionally NOT listed.
const STATIC_ROUTES = ["", "/about", "/services", "/projects", "/certificates", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [...STATIC_ROUTES, ...getProjects().map((p) => `/projects/${p.slug}`)];

  return routes.flatMap((route) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${route}`,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}${route}`])),
      },
    })),
  );
}
