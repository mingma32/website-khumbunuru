import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'zod';

export const siteOrigin = 'https://www.khamsangtrek.in';
const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase words separated by hyphens');
const text = z.string().trim().min(1);
const httpsUrl = z.string().url().refine(value => {
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password && !url.hash;
}, 'Use an absolute HTTPS URL without credentials or a fragment');
const articleSchema = z.object({
  title: text,
  slug: slugSchema,
  description: text,
  featuredImage: z.object({
    src: z.string().regex(/^\/images\/blog\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:avif|webp|png|jpe?g)$/, 'Use a local image under /images/blog/'),
    alt: text,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  author: text,
  authorType: z.enum(['Person', 'Organization']).optional(),
  publicationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
    const date = new Date(value + 'T00:00:00Z');
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, 'Use a real publication date in YYYY-MM-DD format'),
  status: z.literal('published'),
  seoTitle: text.optional(),
  metaDescription: text.optional(),
  canonicalUrl: httpsUrl.optional(),
});

export type BlogPost = z.infer<typeof articleSchema> & {content: string};

// All public consumers use this loader, so drafts never reach cards, routes or SEO.
export function getPublishedPosts(root = process.cwd()): BlogPost[] {
  const directory = join(root, 'content', 'blog');
  if (!existsSync(directory)) return [];
  const posts: BlogPost[] = [];
  for (const entry of readdirSync(directory, {withFileTypes: true})) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const path = join(directory, entry.name);
    try {
      const metadata = JSON.parse(readFileSync(join(path, 'metadata.json'), 'utf8'));
      const state = z.object({status: z.enum(['draft', 'published'])}).parse(metadata);
      if (state.status === 'draft') continue;
      const post = articleSchema.parse(metadata);
      if (post.slug !== entry.name) throw new Error('The slug must match its folder name');
      if (!existsSync(join(root, 'public', post.featuredImage.src))) throw new Error('Featured image does not exist in public/');
      const content = readFileSync(join(path, 'content.md'), 'utf8').trim();
      if (!content) throw new Error('Published articles require nonempty content.md');
      posts.push({...post, content});
    } catch (error) {
      throw new Error(`Invalid blog article at content/blog/${entry.name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return posts.sort((a, b) => b.publicationDate.localeCompare(a.publicationDate) || a.slug.localeCompare(b.slug));
}

export function getPublishedPost(slug: string): BlogPost | undefined {
  return getPublishedPosts().find(post => post.slug === slug);
}

export function formatPublicationDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(value + 'T00:00:00Z'));
}

export function articleUrl(post: BlogPost) {
  return post.canonicalUrl ?? `${siteOrigin}/blog/${post.slug}`;
}
