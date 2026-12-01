import test from "node:test";
import assert from "node:assert/strict";
import { campaignUrl, socialPlatforms, socialShareUrl } from "../lib/article-sharing.ts";

const canonical = "https://anastasios.theodosiou.me/blog/technical-author-evidence-based-technical-writing";

test("campaign links discard visitor URL data and use consistent attribution", () => {
  const url = new URL(campaignUrl(`${canonical}?email=private&token=secret#draft`, "linkedin"));
  assert.equal(url.hash, "");
  assert.deepEqual([...url.searchParams], [["utm_source", "linkedin"], ["utm_medium", "social"], ["utm_campaign", "article_share"]]);
});

test("social composers receive an encoded campaign URL and title where supported", () => {
  const title = "Signals & RxJS: 75% / what's next? Ελληνικά";
  for (const platform of socialPlatforms) {
    const share = new URL(socialShareUrl(platform, canonical, title));
    const target = new URL(share.searchParams.get("url"));
    assert.equal(target.origin + target.pathname, canonical);
    assert.equal(target.searchParams.get("utm_source"), platform);
    if (platform === "x") assert.equal(share.searchParams.get("text"), title);
    if (platform === "reddit") assert.equal(share.searchParams.get("title"), title);
    assert.equal(share.protocol, "https:");
  }
});
