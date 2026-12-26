import type { MetadataRoute } from "next";
import { profile, publicRoutes } from "@/data/portfolio/profile";
export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map(route => ({url: `${profile.website}/${route}`, changeFrequency: "monthly", priority: route ? 0.7 : 1}));
}
