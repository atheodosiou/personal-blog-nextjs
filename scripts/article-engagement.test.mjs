import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { parseConsent, CONSENT_MAX_AGE } from "../lib/consent.ts";
import { articleDepth, createArticleEngagement } from "../lib/article-engagement.ts";

test("article depth uses the article body rather than the footer or page length", () => {
  assert.equal(articleDepth(800, 2000, 800), 0);
  assert.equal(articleDepth(-700, 2000, 800), 0.75);
  assert.equal(articleDepth(-1500, 2000, 800), 1);
  assert.equal(articleDepth(0, 0, 800), 0);
});

test("engagement needs both 60 visible seconds and 75% body depth, then sends once", () => {
  const tracker = createArticleEngagement();
  const sample = (now, depth) => tracker.sample({ now, depth, allowed: true, visible: true });
  assert.equal(sample(0, 0), false);
  assert.equal(sample(59_999, 1), false);
  assert.equal(sample(60_000, 1), true);
  tracker.markSent();
  assert.equal(sample(90_000, 1), false);
  const shallow = createArticleEngagement();
  assert.equal(shallow.sample({ now: 0, depth: 0.5, allowed: true, visible: true }), false);
  assert.equal(shallow.sample({ now: 120_000, depth: 0.5, allowed: true, visible: true }), false);
});

test("hidden time and hidden scrolling do not count", () => {
  const tracker = createArticleEngagement();
  const sample = (now, visible, depth = 0.75) => tracker.sample({ now, visible, depth, allowed: true });
  assert.equal(sample(0, true), false);
  assert.equal(sample(20_000, false), false);
  assert.equal(sample(200_000, false), false);
  assert.equal(sample(220_000, true), false);
  assert.equal(sample(259_999, true), false);
  assert.equal(sample(260_000, true), true);
  const hiddenDepth = createArticleEngagement();
  hiddenDepth.sample({ now: 0, visible: true, depth: 0, allowed: true });
  hiddenDepth.sample({ now: 1, visible: false, depth: 1, allowed: true });
  assert.equal(hiddenDepth.sample({ now: 90_000, visible: true, depth: 0.2, allowed: true }), false);
});

test("pre-consent activity, withdrawal and expiry are discarded", () => {
  const tracker = createArticleEngagement();
  const sample = (now, allowed, depth = 1) => tracker.sample({ now, allowed, visible: true, depth });
  assert.equal(sample(0, false), false);
  assert.equal(sample(100_000, false), false);
  assert.equal(sample(200_000, true, 0.2), false);
  assert.equal(sample(250_000, true), false);
  assert.equal(sample(255_000, false), false);
  assert.equal(sample(400_000, true, 0.2), false);
  assert.equal(sample(460_000, true, 0.2), false);
  assert.equal(sample(460_001, true), true);
});

// Exercise the real component effect with an isolated clock and browser events.
// No Google script or network requests run in this fixture.
function mountArticle(gaId = "G-TEST000") {
  let now = 0;
  let cookie;
  let effect;
  let reads = 0;
  const intervals = new Map();
  const events = [];
  const window = new EventTarget();
  window.innerHeight = 800;
  window.setInterval = (callback) => { intervals.set(1, callback); return 1; };
  window.clearInterval = (id) => intervals.delete(id);
  window.gtag = (...args) => events.push(JSON.parse(JSON.stringify(args)));
  const document = new EventTarget();
  document.visibilityState = "visible";
  const rect = { top: 0, height: 2000 };
  document.querySelector = () => ({ getBoundingClientRect: () => { reads++; return rect; } });
  const exports = {};
  const source = readFileSync(new URL("../components/article-engagement.tsx", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  runInNewContext(compiled, {
    exports, window, document, performance: { now: () => now },
    require: (name) => {
      if (name === "react") return { useEffect: (callback) => { effect = callback; } };
      if (name === "@/lib/consent") return { readConsent: () => parseConsent(cookie, 1_000_000_000_000 + now) };
      if (name === "@/lib/article-engagement") return { articleDepth, createArticleEngagement };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  exports.ArticleEngagement({ articleSlug: "example-article", gaId });
  const cleanup = effect();
  return {
    events, rect, window, document, intervals,
    get reads() { return reads; },
    time: (value) => { now = value; },
    tick: () => { for (const callback of intervals.values()) callback(); },
    consent: (choice) => {
      cookie = encodeURIComponent(JSON.stringify({ version: 1, choice, savedAt: 1_000_000_000_000 + now }));
      window.dispatchEvent(new Event("portfolio-cookie-consent"));
    },
    dispose: () => cleanup?.(),
  };
}

test("component waits for persisted consent and emits only the authored slug once", () => {
  const page = mountArticle();
  page.rect.top = -1000;
  page.time(120_000); page.tick();
  assert.equal(page.reads, 0, "no article measurements before acceptance");
  assert.equal(page.events.length, 0);
  page.rect.top = 0; page.consent("accepted");
  page.time(180_000); page.tick();
  assert.equal(page.events.length, 0, "pre-consent depth was discarded");
  page.rect.top = -700; page.window.dispatchEvent(new Event("scroll"));
  assert.deepEqual(page.events, [["event", "article_engaged", { article_slug: "example-article" }]]);
  assert.equal(page.intervals.size, 0, "timer stops after sending");
  const reads = page.reads;
  page.window.dispatchEvent(new Event("scroll"));
  assert.equal(page.reads, reads, "listeners detach after sending");
  page.dispose();
});

test("component pauses on visibility changes and discards withdrawn or expired consent", () => {
  const page = mountArticle();
  page.rect.top = -700; page.consent("accepted");
  page.time(20_000); page.document.visibilityState = "hidden";
  page.document.dispatchEvent(new Event("visibilitychange"));
  page.time(200_000); page.tick();
  assert.equal(page.events.length, 0);
  page.document.visibilityState = "visible";
  page.document.dispatchEvent(new Event("visibilitychange"));
  page.time(220_000); page.consent("rejected");
  page.time(300_000); page.consent("accepted");
  page.time(359_999); page.tick();
  assert.equal(page.events.length, 0, "withdrawal discarded the earlier 40 seconds");
  page.time(300_000 + CONSENT_MAX_AGE * 1000); page.tick();
  assert.equal(page.events.length, 0, "expired cookie blocks an otherwise eligible event");
  page.dispose();
  assert.equal(page.intervals.size, 0);
});

test("route cleanup and a missing measurement ID leave no active tracking", () => {
  const page = mountArticle();
  page.consent("accepted");
  page.dispose();
  const reads = page.reads;
  page.time(90_000); page.rect.top = -900;
  page.window.dispatchEvent(new Event("scroll")); page.tick();
  assert.equal(page.reads, reads);
  assert.equal(page.events.length, 0);
  assert.equal(page.intervals.size, 0);
  assert.equal(mountArticle("").intervals.size, 0);
});
