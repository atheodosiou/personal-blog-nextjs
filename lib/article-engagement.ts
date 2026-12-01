export const ARTICLE_VISIBLE_MS = 60_000;
export const ARTICLE_DEPTH = 0.75;

export function articleDepth(top: number, height: number, viewportHeight: number) {
  if (!Number.isFinite(height) || height <= 0) return 0;
  return Math.max(0, Math.min(1, (viewportHeight - top) / height));
}

export function createArticleEngagement() {
  let visibleMs = 0;
  let visibleSince: number | null = null;
  let reachedDepth = false;
  let sent = false;

  return {
    sample({ now, allowed, visible, depth }: { now: number; allowed: boolean; visible: boolean; depth: number }) {
      if (!allowed) {
        visibleMs = 0;
        visibleSince = null;
        reachedDepth = false;
        return false;
      }
      if (visibleSince !== null) visibleMs += Math.max(0, now - visibleSince);
      visibleSince = visible ? now : null;
      if (visible && depth >= ARTICLE_DEPTH) reachedDepth = true;
      return !sent && visible && reachedDepth && visibleMs >= ARTICLE_VISIBLE_MS;
    },
    markSent() { sent = true; },
  };
}
