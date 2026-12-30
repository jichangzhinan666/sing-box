import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    path: z.string().regex(/^\/([a-z0-9-]+\/)+$/),
    title: z.string(),
    description: z.string().min(50).max(130),
    primaryKeyword: z.string(),
    searchIntent: z.string(),
    category: z.enum(['windows', 'platform', 'config', 'subscription', 'protocol', 'troubleshooting', 'guide']),
    platforms: z.array(z.enum(['windows', 'macos', 'linux', 'android', 'ios', 'tvos'])),
    coreVersionRange: z.string(),
    guiVersion: z.string().nullable(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
    verifiedAt: z.coerce.date(),
    author: z.literal('kevin'),
    verification: z.enum(['source-checked', 'core-checked', 'hands-on']),
    sources: z.array(z.object({ title: z.string(), url: z.url(), version: z.string(), checkedAt: z.coerce.date() })).min(1),
    related: z.array(z.string()).min(2).max(4),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).max(4),
    /** 上线后的实质修改，写给读者看 */
    changes: z.array(z.object({ date: z.coerce.date(), note: z.string() })).default([]),
    draft: z.boolean(),
  }),
});

export const collections = { articles };