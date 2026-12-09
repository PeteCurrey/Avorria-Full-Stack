import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /* Lets a second dev server run against this checkout without the two
     of them overwriting each other's build manifests in .next. Set
     NEXT_DIST_DIR to something like .next-preview when you need one. */
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
