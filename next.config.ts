import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The app root is dynamic (app/[locale]); the global 404 covers URLs without a locale.
    globalNotFound: true,
  },
  // Cache profiles for the sources.
  cacheLife: {
    // IMA-SC: weekly bulletin; revalidates every 6 h. If the source fails, the last good version stays.
    ima: { stale: 300, revalidate: 6 * 60 * 60, expire: 7 * 24 * 60 * 60 },
    // Open-Meteo: models update hourly; revalidates every 30 min.
    meteo: { stale: 300, revalidate: 30 * 60, expire: 24 * 60 * 60 },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
