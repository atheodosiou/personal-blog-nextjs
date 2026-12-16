import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { assertStatus, request } from "./lib/http.mjs";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3100").origin;
const canonicalOrigin = "https://anastasios.theodosiou.me";
const decode = (value) => value.replace(/&(amp|quot|apos|lt|gt|#x27|#39);/g,
  (_, entity) => ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", "#x27": "'", "#39": "'" })[entity]);
const attributes = (tag) => Object.fromEntries(
  [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], decode(match[2])]),
);
const links = (html) => [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));
const meta = (html, key) => [...html.matchAll(/<meta\b[^>]*>/g)]
  .map(([tag]) => attributes(tag)).find((item) => item.name === key || item.property === key)?.content;
const xmlValues = (xml, name) => [...xml.matchAll(new RegExp(`<${name}(?:\\s[^>]*)?>([^<]*)</${name}>`, "g"))]
  .map((match) => decode(match[1]));

async function read(path, expectedStatus = 200) {
  const response = await request(new URL(path, origin), {
    redirect: "manual",
  });
  assertStatus(response, expectedStatus, path);
  return { response, body: await response.text() };
}

function checkPage(html, expectedCanonical) {
  const canonical = links(html).filter((link) => link.rel === "canonical");
  assert.equal(canonical.length, 1, `${expectedCanonical}: one canonical`);
  assert.equal(new URL(canonical[0].href).href, expectedCanonical, "Canonical identifies this page");
  assert.equal(new URL(meta(html, "og:url")).href, expectedCanonical, "Open Graph URL agrees");
  assert.ok(meta(html, "description"), "Description exists");
  assert.ok(meta(html, "og:image")?.startsWith(canonicalOrigin), "Public Open Graph image");
  assert.equal(meta(html, "twitter:card"), "summary_large_image");
  assert.ok(!meta(html, "robots")?.includes("noindex"), "Published page remains indexable");
  assert.ok(links(html).some((link) => link.type === "application/rss+xml"), "RSS discovery");
  assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, "One primary heading");
  const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((match) => {
      const data = JSON.parse(match[1]);
      return data["@graph"] ?? [data];
    });
  assert.ok(schema.some((item) => item["@type"] === "Person"), "Person identity is server-rendered");
  assert.ok(schema.some((item) => item["@type"] === "WebSite"), "Website identity is server-rendered");
  return schema;
}

const { body: sitemap } = await read("/sitemap.xml");
const urls = xmlValues(sitemap, "loc");
const sitemapEntries = new Map([...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map(([, entry]) => [xmlValues(entry, "loc")[0], {
    lastModified: xmlValues(entry, "lastmod")[0],
    priority: Number(xmlValues(entry, "priority")[0]),
  }]));
const sourcePosts = JSON.parse(await readFile(new URL("../.velite/posts.json", import.meta.url), "utf8"));
const publishedPosts = sourcePosts.filter((post) => post.published);
const expectedArticleUrls = publishedPosts.map((post) => `${canonicalOrigin}/blog/${post.slugAsParams}`).sort();
assert.deepEqual(urls.filter((url) => new URL(url).pathname.startsWith("/blog/")).sort(), expectedArticleUrls,
  "Sitemap includes every published source article, not just the same subset as RSS");
assert.equal(sitemapEntries.get(`${canonicalOrigin}/blog`)?.priority, 1, "Blog has the highest relative priority hint");
for (const [url, entry] of sitemapEntries) {
  assert.ok(Number.isFinite(Date.parse(entry.lastModified)), `${url}: valid lastmod`);
  assert.ok(entry.priority >= 0 && entry.priority <= 1, `${url}: valid priority`);
  if (!new URL(url).pathname.startsWith("/blog/")) continue;
  assert.equal(entry.priority, 1, "Every article inherits the highest relative priority hint");
}
assert.ok(urls.length > 4, "Sitemap contains the content");
assert.equal(new Set(urls).size, urls.length, "No duplicate sitemap URLs");
const images = new Set();
for (const url of urls) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, canonicalOrigin);
  const { body } = await read(`${parsed.pathname}${parsed.search}`);
  const schema = checkPage(body, url);
  images.add(meta(body, "og:image"));
  if (parsed.pathname.startsWith("/blog/")) {
    const article = schema.find((item) => item["@type"] === "BlogPosting");
    assert.equal(article?.url, url, "Article schema URL");
    assert.equal(meta(body, "og:image"), article?.image, "Article social image matches its schema");
    assert.ok(article?.author?.url?.endsWith("/about"), "Article author profile");
    assert.ok(Number.isFinite(Date.parse(article?.datePublished)), "Valid publication date");
    assert.ok(Date.parse(article.dateModified) >= Date.parse(article.datePublished), "Modification is not before publication");
    assert.equal(meta(body, "article:published_time"), article.datePublished);
    assert.equal(Date.parse(sitemapEntries.get(url)?.lastModified), Date.parse(article.dateModified),
      "Sitemap article lastmod agrees with its published modification metadata");
  }
  if (parsed.pathname === "/about") {
    const profile = schema.find((item) => item["@type"] === "ProfilePage");
    const person = schema.find((item) => item["@type"] === "Person");
    assert.ok(profile?.["@id"] && person?.["@id"], "Profile and author have stable identities");
    assert.equal(profile?.mainEntity?.["@id"], person?.["@id"], "Profile identifies the shared author identity");
    assert.equal(person?.mainEntityOfPage?.["@id"], profile?.["@id"], "Author points back to the professional profile");
  }
}

for (const image of images) {
  const parsed = new URL(image);
  await read(parsed.pathname);
}

for (const path of ["/projects", "/projects/study-workspace", "/projects/xlf-sync"]) {
  assert.ok(urls.includes(`${canonicalOrigin}${path}`), `${path}: project is discoverable in sitemap`);
}
for (const path of ["/tags/angular", "/tags/typescript", "/tags/nestjs", "/tags/i18n"]) {
  const { body } = await read(path);
  assert.ok(urls.includes(`${canonicalOrigin}${path}`));
  assert.ok(body.includes('href="/projects/'), `${path}: guide connects to first-hand work`);
}
const { body: archive } = await read("/tags/aws-certification");
assert.ok(meta(archive, "robots")?.includes("noindex"), "Utility tag archives do not compete with substantive guides");
assert.ok(!urls.includes(`${canonicalOrigin}/tags/aws-certification`));
assert.ok(archive.includes('href="/blog/'), "Utility archives remain useful for browsing");
const legacySitemap = await read("/assets/sitemap.xml", 308);
assert.equal(legacySitemap.response.headers.get("location"), "/sitemap.xml");
const { body: missingProject } = await read("/projects/not-a-real-project", 404);
assert.ok(meta(missingProject, "robots")?.includes("noindex"));

for (const query of ["?page=1", "?page=0", "?page=invalid", "?utm_source=test"]) {
  checkPage((await read(`/blog${query}`)).body, `${canonicalOrigin}/blog`);
}

for (const path of ["/blog/test-article", "/blog/code-blocks", "/blog/not-a-real-post", "/tags/not-a-real-topic"]) {
  assert.ok(!urls.some((url) => new URL(url).pathname === path), "Draft/missing URL excluded");
  const { body } = await read(path, 404);
  assert.ok(meta(body, "robots")?.includes("noindex"), "404 is not indexable");
}

const { body: robots } = await read("/robots.txt");
const robotGroups = robots.trim().split(/\r?\n\s*\r?\n/);
// AI crawlers (search, live fetch and training) may read the site and llms.txt.
for (const bot of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot",
  "Claude-User", "PerplexityBot", "Google-Extended"]) {
  const rules = robotGroups.find((group) => new RegExp(`User-Agent: ${bot}\\s`, "i").test(group));
  assert.match(rules ?? "", /^Allow: \/$/m, `${bot} is allowed`);
  assert.match(rules ?? "", /^Disallow: \/api\/$/m, `${bot} excludes API endpoints`);
  assert.doesNotMatch(rules ?? "", /^Disallow: \/$/m, `${bot} is not blocked`);
}
assert.match(robots, /Sitemap: https:\/\/anastasios\.theodosiou\.me\/sitemap\.xml/);
assert.match(robots, /Sitemap: https:\/\/anastasios\.theodosiou\.me\/feed\.xml/,
  "Robots also advertises the article RSS feed for discovery");
const { response: feedResponse, body: feed } = await read("/feed.xml");
assert.ok(feedResponse.headers.get("content-type")?.includes("application/rss+xml"));
assert.match(feedResponse.headers.get("cache-control") ?? "", /(?:^|,)\s*max-age=0(?:,|$)/i,
  "RSS requires cache revalidation so new releases are discoverable");
assert.match(feedResponse.headers.get("cache-control") ?? "", /must-revalidate/i);
const articleUrls = urls.filter((url) => new URL(url).pathname.startsWith("/blog/"));
assert.deepEqual(xmlValues(feed, "guid").sort(), articleUrls.sort(), "RSS includes exactly the published articles");
const expectedFeedUpdate = Math.max(...publishedPosts.map((post) => Date.parse(post.updated ?? post.date)));
assert.equal(Date.parse(xmlValues(feed, "lastBuildDate")[0]), Math.floor(expectedFeedUpdate / 1000) * 1000,
  "RSS freshness follows actual article updates at RFC 822 second precision");
assert.ok(!/test-article|code-blocks/.test(feed), "No draft leakage in RSS");
const { response: llmsResponse, body: llms } = await read("/llms.txt");
assert.ok(llmsResponse.headers.get("content-type")?.includes("text/markdown"), "llms.txt is served as Markdown");
assert.match(llms, /^# Anastasios Theodosiou\n\n> /, "llms.txt opens with the H1 name and a summary blockquote");
for (const url of [...articleUrls, `${canonicalOrigin}/about`, `${canonicalOrigin}/projects`, `${canonicalOrigin}/llms-full.txt`]) {
  assert.ok(llms.includes(`](${url})`), `llms.txt links ${url}`);
}
const { body: llmsFull } = await read("/llms-full.txt");
for (const url of articleUrls) assert.ok(llmsFull.includes(`URL: ${url}`), `llms-full.txt contains ${url}`);
assert.ok(!/test-article|code-blocks/.test(llms + llmsFull), "No draft leakage in llms.txt");
assert.ok(!/\]\(\/(?!\/)/.test(llmsFull), "llms-full.txt links are absolute");
console.log(`SEO checks passed: ${urls.length} sitemap pages, ${articleUrls.length} articles, ${images.size} social images, pagination, RSS, llms.txt, robots, and draft/404 protection.`);
