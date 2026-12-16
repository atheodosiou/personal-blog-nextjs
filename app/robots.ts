import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// AI crawlers named explicitly so the policy is visible in robots.txt.
// A named group replaces the "*" group for that bot, so each repeats the
// /api/ rule. /llms.txt and /llms-full.txt are allowed for all of them.
// One group per bot keeps each policy readable and checkable on its own.
const aiCrawlers = [
  "GPTBot", // OpenAI training crawler
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User", // ChatGPT live fetches
  "ClaudeBot", // Anthropic crawler
  "Claude-SearchBot", // Claude search
  "Claude-User", // Claude live fetches
  "PerplexityBot", // Perplexity search
  "Google-Extended", // Gemini / Vertex AI use of Google-crawled content
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // JSON endpoints (view counters, OG renderer) have no search value.
      { userAgent: "*", allow: "/", disallow: "/api/" },
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: "/", disallow: "/api/" })),
    ],
    sitemap: [absoluteUrl("/sitemap.xml"), absoluteUrl("/feed.xml")],
  };
}
