import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve, sep} from 'node:path';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {moduleUrl} from './helpers/render.mjs';

const {getPublishedPosts, getPublishedPost, formatPublicationDate} = await import(moduleUrl('lib/blog.ts'));
const {getArticleMetadata, getArticleStructuredData} = await import(moduleUrl('lib/blog-seo.ts'));
const {default: BlogList, BlogCard} = await import(moduleUrl('components/BlogList.tsx'));
const {default: Article, generateMetadata, generateStaticParams} = await import(moduleUrl('app/blog/[slug]/page.tsx'));
const {default: sitemap} = await import(moduleUrl('app/sitemap.ts'));
const html = node => renderToStaticMarkup(node);

// Fixtures exist only in temporary test directories, never in the publishing tree.
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'khumbu-blog-test-'));
  function write(slug, overrides = {}, content = '## Test heading\n\nA **test** paragraph.\n\n- One\n- Two\n\n[Services](/services)') {
    const directory = join(root, 'content/blog', slug);
    mkdirSync(directory, {recursive: true});
    mkdirSync(join(root, 'public/images/blog'), {recursive: true});
    writeFileSync(join(root, 'public/images/blog/test.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1sAAAAASUVORK5CYII=', 'base64'));
    const metadata = {title: 'Test article', slug, description: 'A test description.', author: 'Test author', publicationDate: '2026-01-02', status: 'published', featuredImage: {src: '/images/blog/test.png', alt: 'Test image', width: 1, height: 1}, ...overrides};
    writeFileSync(join(directory, 'metadata.json'), JSON.stringify(metadata));
    writeFileSync(join(directory, 'content.md'), content);
  }
  function cleanup() {
    const target = resolve(root);
    assert.ok(target.startsWith(resolve(tmpdir()) + sep) && target.split(sep).at(-1).startsWith('khumbu-blog-test-'));
    rmSync(target, {recursive: true, force: true});
  }
  return {root, write, cleanup};
}

test('empty publishing tree renders a useful empty state without sample articles', () => {
  const f = fixture();
  try {
    assert.deepEqual(getPublishedPosts(f.root), []);
    const markup = html(createElement(BlogList, {posts: []}));
    assert.match(markup, /There are no published articles yet/);
    assert.match(markup, /href="\/services"/);
    assert.doesNotMatch(markup, /class="blog-card"/);
  } finally { f.cleanup(); }
});

test('loader sorts published articles and keeps incomplete drafts private', () => {
  const f = fixture();
  try {
    f.write('older');
    f.write('newer', {publicationDate: '2026-02-03'});
    mkdirSync(join(f.root, 'content/blog/secret-draft'));
    writeFileSync(join(f.root, 'content/blog/secret-draft/metadata.json'), '{"status":"draft"}');
    assert.deepEqual(getPublishedPosts(f.root).map(p => p.slug), ['newer', 'older']);
    assert.equal(formatPublicationDate('2026-01-02'), '2 January 2026');
  } finally { f.cleanup(); }
});

test('invalid published metadata, missing images and empty bodies fail clearly', () => {
  const f = fixture();
  try {
    for (const overrides of [{slug: 'wrong-slug'}, {publicationDate: '2026-02-30'}, {author: ''}, {status: 'typo'}, {canonicalUrl: 'javascript:alert(1)'}, {featuredImage: {src: '/images/blog/missing.webp', alt: 'Missing', width: 1200, height: 630}}, {featuredImage: {src: '/images/blog/test.png', alt: '', width: 1, height: 1}}]) {
      f.write('invalid', overrides);
      assert.throws(() => getPublishedPosts(f.root), /Invalid blog article at content\/blog\/invalid/);
    }
    f.write('invalid', {}, '   ');
    assert.throws(() => getPublishedPosts(f.root), /nonempty content.md/);
  } finally { f.cleanup(); }
});

test('publishing automatically creates cards, routes, SEO and sitemap entries; drafts return 404', async () => {
  const f = fixture();
  const previous = process.cwd();
  try {
    f.write('published', {seoTitle: 'Custom SEO title', metaDescription: 'Custom SEO description', canonicalUrl: 'https://www.khamsangtrek.in/blog/published'});
    f.write('draft', {status: 'draft', title: 'Private draft title'});
    process.chdir(f.root);
    const [post] = getPublishedPosts();
    assert.deepEqual(generateStaticParams(), [{slug: 'published'}]);
    assert.equal(getPublishedPost('../draft'), undefined);
    const card = html(createElement(BlogCard, {post}));
    assert.equal((card.match(/<a\b/g) || []).length, 1);
    for (const pattern of [/href="\/blog\/published"/, /alt="Test image"/, /<h2>Test article<\/h2>/, /A test description\./, /<time dateTime="2026-01-02">2 January 2026<\/time>/]) assert.match(card, pattern);
    const listing = html(createElement(BlogList, {posts: getPublishedPosts()}));
    assert.doesNotMatch(listing, /Private draft title|\/blog\/draft/);
    const metadata = await generateMetadata({params: Promise.resolve({slug: 'published'})});
    assert.deepEqual(metadata.title, {absolute: 'Custom SEO title'});
    assert.equal(metadata.description, 'Custom SEO description');
    assert.equal(metadata.alternates.canonical, 'https://www.khamsangtrek.in/blog/published');
    assert.equal(metadata.openGraph.type, 'article');
    assert.equal(metadata.openGraph.title, 'Custom SEO title');
    assert.equal(metadata.twitter.description, 'Custom SEO description');
    const article = html(await Article({params: Promise.resolve({slug: 'published'})}));
    for (const pattern of [/<h1>Test article<\/h1>/, /By Test author/, /<h2>Test heading<\/h2>/, /<strong>test<\/strong>/, /<ul>/, /href="\/blog"/, /"@type":"BlogPosting"/]) assert.match(article, pattern);
    assert.ok(sitemap().some(entry => entry.url === 'https://www.khamsangtrek.in/blog/published'));
    assert.ok(!sitemap().some(entry => entry.url.includes('/blog/draft')));
    for (const slug of ['draft', 'unknown', 'technology-plan']) {
      await assert.rejects(() => Article({params: Promise.resolve({slug})}), /Route not found/);
      await assert.rejects(() => generateMetadata({params: Promise.resolve({slug})}), /Route not found/);
    }
    f.write('published', {status: 'draft'});
    assert.deepEqual(generateStaticParams(), []);
    assert.ok(!sitemap().some(entry => entry.url.includes('/blog/')));
  } finally { process.chdir(previous); f.cleanup(); }
});

test('Markdown is readable and cannot execute HTML or unsafe links; JSON-LD is escaped', async () => {
  const f = fixture();
  const previous = process.cwd();
  try {
    f.write('safety', {title: '</script><script>alert(1)</script>'}, '# Heading\n\n<script>alert(1)</script>\n\n[unsafe](javascript:alert%281%29)\n\n![unoptimized](/image.png)\n\n> Quote\n\n```js\nconst x = 1;\n```');
    process.chdir(f.root);
    const article = html(await Article({params: Promise.resolve({slug: 'safety'})}));
    assert.equal((article.match(/<h1>/g) || []).length, 1);
    assert.match(article, /<h2>Heading<\/h2>/);
    assert.doesNotMatch(article, /<script>alert|href="javascript:|alt="unoptimized"/);
    assert.match(article, /\\u003c\/script>/);
    const json = JSON.parse(article.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(json.headline, '</script><script>alert(1)</script>');
  } finally { process.chdir(previous); f.cleanup(); }
});

test('SEO defaults and custom canonical propagate to structured data', () => {
  const f = fixture();
  try {
    f.write('seo');
    const [post] = getPublishedPosts(f.root);
    const metadata = getArticleMetadata(post);
    assert.deepEqual(metadata.title, {absolute: 'Test article | Khumbu Nuru I.T. Services'});
    assert.equal(metadata.description, post.description);
    assert.equal(metadata.alternates.canonical, 'https://www.khamsangtrek.in/blog/seo');
    const json = getArticleStructuredData({...post, canonicalUrl: 'https://example.org/original'});
    assert.equal(json.mainEntityOfPage['@id'], 'https://example.org/original');
    assert.equal(json.datePublished, '2026-01-02');
    assert.equal(json.author.name, 'Test author');
    assert.equal(json.image.url, 'https://www.khamsangtrek.in/images/blog/test.png');
    assert.equal(getArticleStructuredData({...post, author: 'Khumbu Nuru I.T. Services', authorType: 'Organization'}).author['@type'], 'Organization');
  } finally { f.cleanup(); }
});

test('Markdown comparison tables render semantic headers in a keyboard-accessible scrolling region', async () => {
  const f = fixture();
  const previous = process.cwd();
  try {
    f.write('comparison', {}, '| Manual management | Digital management |\n| --- | --- |\n| Notebooks | Organized bookings |');
    process.chdir(f.root);
    const article = html(await Article({params: Promise.resolve({slug: 'comparison'})}));
    assert.match(article, /role="region" aria-label="Article comparison table" tabindex="0"/);
    assert.match(article, /<thead>/);
    assert.match(article, /<th>Manual management<\/th>/);
    assert.match(article, /<td>Organized bookings<\/td>/);
  } finally { process.chdir(previous); f.cleanup(); }
});
