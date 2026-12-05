import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const faq = z.object({ q: z.string(), a: z.string() });

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date(),
    /** Full <title> when the article title is too long for Google. */
    seoTitle: z.string().optional(),
    /** Optional Q&A rendered below the post and emitted as FAQPage structured data.
     *  Diagnostic posts should use this, it's the shape AI assistants quote from. */
    faqs: z.array(faq).optional(),
  }),
});

const servicePages = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/service-pages" }),
  schema: z.object({
    h1: z.string(),
    metaTitle: z.string(),
    description: z.string(),
    serviceType: z.string(),
    faqs: z.array(faq),
  }),
});

const townPages = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/town-pages" }),
  schema: z.object({
    h1: z.string(),
    metaTitle: z.string(),
    description: z.string(),
    nearby: z.array(z.string()),
    faqs: z.array(faq),
  }),
});

export const collections = { blog, servicePages, townPages };
