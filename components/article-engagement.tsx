"use client";

import { useEffect } from "react";
import { readConsent } from "@/lib/consent";
import { articleDepth, createArticleEngagement } from "@/lib/article-engagement";

export function ArticleEngagement({ articleSlug, gaId }: { articleSlug: string; gaId?: string }) {
  useEffect(() => {
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    const body = document.querySelector<HTMLElement>("[data-article-body]");
    if (!body) return;
    const tracker = createArticleEngagement();
    let timer: number;
    const sample = () => {
      const allowed = readConsent()?.choice === "accepted" &&
        !(window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`];
      const visible = document.visibilityState === "visible";
      const rect = allowed && visible ? body.getBoundingClientRect() : null;
      const eligible = tracker.sample({
        now: performance.now(), allowed, visible,
        depth: rect ? articleDepth(rect.top, rect.height, window.innerHeight) : 0,
      });
      if (eligible && typeof window.gtag === "function") {
        window.gtag("event", "article_engaged", { article_slug: articleSlug });
        tracker.markSent();
        cleanup();
      }
    };
    const cleanup = () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", sample);
      window.removeEventListener("resize", sample);
      window.removeEventListener("portfolio-cookie-consent", sample);
      document.removeEventListener("visibilitychange", sample);
    };
    window.addEventListener("scroll", sample, { passive: true });
    window.addEventListener("resize", sample);
    window.addEventListener("portfolio-cookie-consent", sample);
    document.addEventListener("visibilitychange", sample);
    timer = window.setInterval(sample, 1000);
    sample();
    return cleanup;
  }, [articleSlug, gaId]);
  return null;
}
