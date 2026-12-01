export const socialPlatforms = ["linkedin", "x", "reddit"] as const;
export type SocialPlatform = (typeof socialPlatforms)[number];

// Shares always start from the authored canonical URL, never the visitor's
// current query string, fragment or private URL parameters.
export function campaignUrl(canonical: string, source: SocialPlatform, campaign = "article_share") {
  const url = new URL(canonical);
  url.search = "";
  url.hash = "";
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}

export function socialShareUrl(platform: SocialPlatform, canonical: string, title: string) {
  const url = campaignUrl(canonical, platform);
  const endpoints = {
    linkedin: "https://www.linkedin.com/sharing/share-offsite/",
    x: "https://twitter.com/intent/tweet",
    reddit: "https://www.reddit.com/submit",
  };
  const share = new URL(endpoints[platform]);
  share.searchParams.set("url", url);
  if (platform === "x") share.searchParams.set("text", title);
  if (platform === "reddit") share.searchParams.set("title", title);
  return share.toString();
}
