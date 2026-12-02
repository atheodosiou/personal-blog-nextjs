import type { MetadataRoute } from "next";
import { slug } from "github-slugger";
import { getPublishedPosts, POSTS_PER_PAGE } from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";
import { getAllTags, getPostsByTagSlug } from "@/lib/utils";
import { projects } from "@/config/projects";
import { topicGuides } from "@/config/topics";
import { pageRevisions } from "@/config/content-revisions";

const latestDate = (...dates: (string | undefined)[]) =>
  dates.filter((date): date is string => Boolean(date))
    .sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);

export default function sitemap(): MetadataRoute.Sitemap {
  const published = getPublishedPosts();
  const lastUpdated = (items: typeof published) =>
    latestDate(...items.map((post) => post.updated ?? post.date));
  const latestArticleUpdate = lastUpdated(published);
  const latestProjectUpdate = latestDate(...projects.map((project) => project.updated));
  const blogUpdated = latestDate(pageRevisions.blog, latestArticleUpdate);
  const guideSlugs = [...new Set(Object.keys(getAllTags(published)).map((tag) => slug(tag)))]
    .filter((tag) => Boolean(topicGuides[tag]));
  const totalPages = Math.max(1, Math.ceil(published.length / POSTS_PER_PAGE));

  return [
    {
      url: absoluteUrl(),
      lastModified: latestDate(pageRevisions.home, lastUpdated(published.slice(0, 2)), latestProjectUpdate),
      priority: 0.8,
    },
    { url: absoluteUrl("/about"), lastModified: pageRevisions.about, priority: 0.7 },
    { url: absoluteUrl("/privacy"), lastModified: pageRevisions.privacy, priority: 0.2 },
    { url: absoluteUrl("/cookies"), lastModified: pageRevisions.cookies, priority: 0.2 },
    // Relative hints for crawlers that use them. Google ignores priority and
    // changefreq; accurate lastmod and discoverable links remain the signals.
    { url: absoluteUrl("/blog"), lastModified: blogUpdated, priority: 1 },
    {
      url: absoluteUrl("/tags"),
      lastModified: latestDate(pageRevisions.tags, latestArticleUpdate, ...Object.values(topicGuides).map((guide) => guide.updated)),
      priority: 0.5,
    },
    { url: absoluteUrl("/projects"), lastModified: latestDate(pageRevisions.projects, latestProjectUpdate), priority: 0.7 },
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      lastModified: project.updated,
      priority: 0.7,
    })),
    ...Array.from({ length: totalPages - 1 }, (_, index) => ({
      url: absoluteUrl(`/blog?page=${index + 2}`),
      lastModified: blogUpdated,
      priority: 0.8,
    })),
    ...published.map((post) => ({
      url: absoluteUrl(`/blog/${post.slugAsParams}`),
      lastModified: post.updated ?? post.date,
      priority: 1,
    })),
    ...guideSlugs
      .map((tag) => ({
        url: absoluteUrl(`/tags/${tag}`),
        lastModified: latestDate(topicGuides[tag].updated, lastUpdated(getPostsByTagSlug(published, tag))),
        priority: 0.6,
      })),
  ];
}
