import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://liccy.site/sitemap.xml",
    host: "https://liccy.site",
  };
}
