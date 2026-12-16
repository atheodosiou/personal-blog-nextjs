import { defineConfig, defineCollection, s } from "velite";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

const computedFields = <T extends { slug: string }>(data: T) => ({
  ...data,
  slugAsParams: data.slug.split("/").slice(1).join("/"),
});

const codeHighlighting: PrettyCodeOptions = {
  theme: "github-dark",
  transformers: [{
    name: "readable-code-comments",
    tokens(lines) {
      // GitHub Dark's comment gray has only 3.04:1 contrast on #24292e.
      // Keep the existing syntax palette, with 5.86:1 contrast for comments.
      for (const line of lines) for (const token of line) {
        if (token.color?.toLowerCase() === "#6a737d") token.color = "#9AA5B1";
      }
    },
  }],
};

const posts = defineCollection({
  name: "Post",
  pattern: "blog/**/*.mdx",
  schema: s
    .object({
      slug: s.path(),
      title: s.string().max(99),
      description: s.string().max(999).optional(),
      author: s.string().optional(),
      keywords: s.array(s.string()).optional(),
      date: s.isodate(),
      updated: s.isodate().optional(),
      published: s.boolean().default(true),
      tags: s.array(s.string()).optional(),
      body: s.mdx(),
      // Unrendered Markdown source, served to AI agents in /llms-full.txt.
      raw: s.raw(),
      header: s.string().optional(),
      readTime: s.string(),
      devTo: s.string().optional(),
      buymeacoffee: s.string().optional()
    })
    .transform(computedFields),
});

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: { posts },
  mdx: {
    rehypePlugins: [
      rehypeSlug,
      [rehypePrettyCode, codeHighlighting],
      [
        rehypeAutolinkHeadings,
        {
          behavior: "wrap",
          properties: {
            className: ["subheading-anchor"],
            // The visible heading text is also the link's accessible name.
          },
        },
      ],
    ],
    remarkPlugins: [],
  },
});
