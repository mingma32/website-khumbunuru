import type {Metadata} from 'next';
import {articleUrl, siteOrigin, type BlogPost} from './blog';

export function getArticleMetadata(post: BlogPost): Metadata {
  const title = post.seoTitle ?? `${post.title} | Khumbu Nuru I.T. Services`;
  const description = post.metaDescription ?? post.description;
  const image = {url: siteOrigin + post.featuredImage.src, alt: post.featuredImage.alt, width: post.featuredImage.width, height: post.featuredImage.height};
  return {
    metadataBase: null,
    title: {absolute: title}, description,
    alternates: {canonical: articleUrl(post)},
    openGraph: {
      type: 'article', title, description, url: articleUrl(post), siteName: 'Khumbu Nuru I.T. Services',
      publishedTime: post.publicationDate, authors: [post.author], images: [image],
    },
    twitter: {card: 'summary_large_image', title, description, images: [{url: image.url, alt: image.alt}]},
  };
}

export function getArticleStructuredData(post: BlogPost) {
  return {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: post.title, description: post.description, datePublished: post.publicationDate,
    author: {'@type': post.authorType ?? 'Person', name: post.author},
    publisher: {
      '@type': 'Organization', name: 'Khumbu Nuru I.T. Services', url: siteOrigin,
      logo: {'@type': 'ImageObject', url: `${siteOrigin}/images/khumbu-nuru-logo.png`},
    },
    image: {'@type': 'ImageObject', url: siteOrigin + post.featuredImage.src, width: post.featuredImage.width, height: post.featuredImage.height},
    url: articleUrl(post), mainEntityOfPage: {'@type': 'WebPage', '@id': articleUrl(post)},
  };
}
