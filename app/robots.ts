import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // JSON endpoints (view counters, OG renderer) have no search value.
      { userAgent: "*", allow: "/", disallow: "/api/" },
      // Search visibility in ChatGPT; this is separate from GPTBot training.
      { userAgent: "OAI-SearchBot", allow: "/", disallow: "/api/" },
      // Keep search discoverability while opting out of GPTBot training crawls.
      { userAgent: "GPTBot", disallow: "/" },
    ],
    sitemap: [absoluteUrl("/sitemap.xml"), absoluteUrl("/feed.xml")],
  };
}
