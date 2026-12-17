# Publishing articles

The blog reads real articles from this directory. There are no sample posts. The listing shows an empty state until the first article is published. The existing Blog links in the header and footer already point to `/blog`.

## Add your first real article

1. Create `content/blog/your-article-slug/`. Use lowercase letters, numbers and single hyphens. Choose the slug before publishing; keep it stable so existing links continue to work.
2. Write the article in `content.md` inside that folder.
3. Put the featured photograph or illustration in `public/images/blog/`. Use an appropriately compressed WebP, AVIF, JPEG or PNG image, ideally at least 1200 pixels wide. Supply its actual width and height and descriptive alt text. Images use Next.js responsive optimization and lazy loading on cards.
4. Add `metadata.json` in the article folder, with these fields:

| Field | Required when published | Value |
| --- | --- | --- |
| `title` | Yes | The article's visible title |
| `slug` | Yes | Exactly the folder name |
| `description` | Yes | A short summary for cards and the article introduction |
| `featuredImage` | Yes | Object containing `src` (e.g. `/images/blog/your-photo.webp`), `alt`, numeric `width` and numeric `height` |
| `author` | Yes | The real author's name |
| `authorType` | No | `Person` (default) or `Organization` for a company byline |
| `publicationDate` | Yes | The real publication date, `YYYY-MM-DD` |
| `status` | Yes | `draft` or `published` |
| `seoTitle` | No | Exact SEO title; defaults to the title plus ` | Khumbu Nuru I.T. Services` |
| `metaDescription` | No | SEO description; defaults to `description` |
| `canonicalUrl` | No | Absolute HTTPS canonical URL; defaults to `https://www.khamsangtrek.in/blog/` plus the slug |

While writing, `metadata.json` may contain only `{"status":"draft"}`. Draft bodies and incomplete draft metadata are never loaded publicly. Set `status` to `published` only after all required fields and the article are ready. Invalid published content fails the build with its folder name and validation error.

5. Run `pnpm test`, `pnpm lint` and `pnpm build`. Use `pnpm dev` for local review and check `/blog`, `/blog/your-article-slug` and `/sitemap.xml`.
6. Commit the article folder and image, then deploy using the existing hosting workflow. The listing, article route, canonical, Open Graph, Twitter card, BlogPosting structured data and sitemap update automatically. No page code needs editing.

## Markdown support

Use ordinary Markdown paragraphs, `##` and `###` headings, **bold**, *emphasis*, lists, blockquotes, links, comparison tables and fenced code blocks. The page supplies the H1 title; a Markdown H1 is rendered as H2 to keep a single H1. Raw HTML and executable MDX are disabled. Links are sanitized by the Markdown renderer. Inline Markdown images are intentionally disabled; the required featured image has validated alt text, dimensions and responsive optimization.

Publication dates are displayed consistently in UTC. There is no scheduler or browser-based CMS: publishing/unpublishing requires rebuilding and deploying. A future date does not schedule publication; keep the article as a draft until release. Removing an article or changing it back to `draft` removes its route and sitemap entry on the next build. Unknown, removed and draft slugs return 404. Drafts are not sent to the browser; keep confidential source material outside the public Git repository as well.

Custom canonicals are intended for republished material. Sitemap entries use the website's own public route; metadata and structured data identify the supplied canonical. No modification timestamps are invented.
