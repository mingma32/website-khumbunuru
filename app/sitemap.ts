import type { MetadataRoute } from 'next';
import { posts, services } from '@/lib/content';
import { serviceDetails } from '@/lib/serviceDetails';

// The apex domain redirects to www. List only final, public, indexable URLs.
// Blog and service entries come from the same data used to render their routes.
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = 'https://www.khamsangtrek.in';
  const paths = [
    '/', '/about', '/services', '/blog', '/contact',
    ...services.filter(service => serviceDetails[service.id]).map(service => `/services/${service.id}`),
    ...posts.map(post => `/blog/${post.slug}`),
  ];

  // No fabricated lastmod dates: the content currently has no verified timestamps.
  return [...new Set(paths)].map(path => ({ url: `${origin}${path}` }));
}
