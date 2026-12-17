import Link from 'next/link';
import Image from 'next/image';
import {BookOpen} from 'lucide-react';
import {formatPublicationDate, type BlogPost} from '@/lib/blog';

export function BlogCard({post}: {post: BlogPost}) {
  return <Link className="blog-card" href={`/blog/${post.slug}`}>
    <div className="blog-featured-image"><Image
      src={post.featuredImage.src} alt={post.featuredImage.alt}
      width={post.featuredImage.width} height={post.featuredImage.height}
      sizes="(max-width: 650px) calc(100vw - 40px), (max-width: 900px) calc((100vw - 89px) / 2), (max-width: 1599px) 397px, 437px"
    /></div>
    <div className="blog-content">
      <div className="post-meta"><time dateTime={post.publicationDate}>{formatPublicationDate(post.publicationDate)}</time></div>
      <h2>{post.title}</h2>
      <p>{post.description}</p>
      <span className="text-link">Read article</span>
    </div>
  </Link>;
}

export default function BlogList({posts}: {posts: BlogPost[]}) {
  if (!posts.length) return <div className="blog-empty">
    <span className="icon-box"><BookOpen size={26} aria-hidden="true"/></span>
    <h2>Insights are on the way.</h2>
    <p>There are no published articles yet. Visit again for practical perspectives on technology, websites, software, and digital business.</p>
    <Link href="/services" className="button secondary">Explore our services</Link>
  </div>;
  return <div className="blog-grid">{posts.map(post => <BlogCard post={post} key={post.slug}/>)}</div>;
}
