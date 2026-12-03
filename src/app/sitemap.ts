import type { MetadataRoute } from "next";

const BASE_URL = "https://avorria.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/capabilities",
    "/capabilities/digital-growth",
    "/capabilities/digital-experiences",
    "/capabilities/intelligent-systems",
    "/work",
    "/experiments",
    "/intelligence",
    "/about",
    "/start-a-project",
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route.startsWith("/capabilities") ? 0.9 : 0.8,
  }));
}
