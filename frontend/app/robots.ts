import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/intake", "/how-we-change", "/clients", "/pricing", "/login", "/register"],
        disallow: [
          "/api",
          "/profile",
          "/studio",
          "/workspace"
        ]
      }
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl
  };
}
