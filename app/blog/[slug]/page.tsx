import Link from 'next/link';
import Image from 'next/image';
import {notFound} from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {CTA} from '@/components/Site';
import {formatPublicationDate, getPublishedPost, getPublishedPosts} from '@/lib/blog';
import {getArticleMetadata, getArticleStructuredData} from '@/lib/blog-seo';
import '../blog.css';

type ArticleProps = {params: Promise<{slug: string}>};

export function generateStaticParams() {
  return getPublishedPosts().map(post => ({slug: post.slug}));
}

export async function generateMetadata({params}: ArticleProps) {
  const post = getPublishedPost((await params).slug);
  if (!post) notFound();
  return getArticleMetadata(post);
}

export default async function Article({params}: ArticleProps) {
  const post = getPublishedPost((await params).slug);
  if (!post) notFound();
  return <>
    <article className="container article blog-article">
      <Link href="/blog" className="text-link">Back to all insights</Link>
      <header className="article-heading">
        <p className="eyebrow">IDEAS & INSIGHTS</p>
        <h1>{post.title}</h1>
        <p className="lead">{post.description}</p>
        <p className="article-byline"><span>By {post.author}</span><time dateTime={post.publicationDate}>{formatPublicationDate(post.publicationDate)}</time></p>
      </header>
      <Image className="article-featured-image" src={post.featuredImage.src} alt={post.featuredImage.alt}
        width={post.featuredImage.width} height={post.featuredImage.height}
        sizes="(max-width: 650px) calc(100vw - 40px), (max-width: 900px) calc(100vw - 64px), 830px" preload/>
      <div className="article-body blog-prose">
        <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} disallowedElements={['img']} components={{
          h1: ({children}) => <h2>{children}</h2>,
          table: ({children}) => <div className="article-table" role="region" aria-label="Article comparison table" tabIndex={0}><table>{children}</table></div>,
        }}>{post.content}</ReactMarkdown>
      </div>
      <Link href="/blog" className="text-link">Back to all insights</Link>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(getArticleStructuredData(post)).replace(/</g, '\\u003c')}}/>
    </article><CTA/>
  </>;
}
