import { siteConfig } from "@/config/site";
import { projects } from "@/config/projects";
import { getPublishedPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";

// llms.txt (https://llmstxt.org): a Markdown index that gives language models
// and AI agents a clean summary of the site and links to its key pages.

type Post = ReturnType<typeof getPublishedPosts>[number];

const plain = (text: string) => text.replace(/`/g, "");
const day = (date: string) => date.slice(0, 10);
const link = (title: string, path: string, description?: string) =>
  `- [${plain(title)}](${absoluteUrl(path)})${description ? `: ${plain(description)}` : ""}`;

function header() {
  return [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    `${siteConfig.name} is a ${siteConfig.role} and Associate Manager at ARHS Group. The site covers Angular, TypeScript, frontend architecture and AI agents, plus the open-source developer tools ${siteConfig.name} builds. All content is in English.`,
  ];
}

function sections(posts: Post[]) {
  return [
    "## About",
    "",
    link("About and career", "/about", "Professional profile, work experience, education and engineering areas"),
    link("CV (PDF)", siteConfig.links.resume, `Résumé of ${siteConfig.name}, ${siteConfig.role}`),
    "",
    "## Projects",
    "",
    link("All projects", "/projects"),
    ...projects.map((project) => link(project.title, `/projects/${project.slug}`, project.intro)),
    "",
    "## Articles",
    "",
    link("Blog", "/blog", "All engineering articles, newest first"),
    ...posts.map((post) => link(post.title, `/blog/${post.slugAsParams}`, post.description)),
    "",
    "## Contact",
    "",
    `- Email: ${siteConfig.email}`,
    `- [GitHub](${siteConfig.links.github})`,
    `- [LinkedIn](${siteConfig.links.linkedin})`,
    `- [DEV Community](${siteConfig.links.devto})`,
    "",
    "## Optional",
    "",
    link("Full article text", "/llms-full.txt", "Every published article in Markdown, in one file"),
    link("RSS feed", "/feed.xml"),
    link("Sitemap", "/sitemap.xml"),
    link("Topics", "/tags", "Articles grouped by topic"),
  ];
}

// Root-relative links and images in the MDX source become absolute, so the
// text still works once an agent has copied it out of this site.
function absolutizeLinks(markdown: string) {
  return markdown.replace(/\]\((\/[^)\s]*)/g, (_, path: string) => `](${absoluteUrl(path)}`);
}

function article(post: Post) {
  const meta = [
    `URL: ${absoluteUrl(`/blog/${post.slugAsParams}`)}`,
    `Published: ${day(post.date)}`,
    ...(post.updated ? [`Updated: ${day(post.updated)}`] : []),
    `Author: ${post.author ?? siteConfig.author}`,
    ...(post.tags?.length ? [`Tags: ${post.tags.join(", ")}`] : []),
  ];
  return [
    `# ${plain(post.title)}`,
    "",
    ...(post.description ? [`> ${plain(post.description)}`, ""] : []),
    ...meta.map((line) => `${line}  `),
    "",
    absolutizeLinks(post.raw.trim()),
  ].join("\n");
}

export function llmsTxt() {
  return [...header(), "", ...sections(getPublishedPosts())].join("\n") + "\n";
}

export function llmsFullTxt() {
  const posts = getPublishedPosts();
  return [
    ...header(),
    "",
    `This file contains the full Markdown source of all ${posts.length} published articles. The index is at ${absoluteUrl("/llms.txt")}.`,
    "",
    ...posts.map((post) => `---\n\n${article(post)}\n`),
  ].join("\n");
}

export const llmsHeaders = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "public, max-age=0, must-revalidate",
  "X-Robots-Tag": "noindex",
};
