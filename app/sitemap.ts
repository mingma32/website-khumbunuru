import type {MetadataRoute} from 'next';
import {services} from '@/lib/content';
import {getPublishedPosts, siteOrigin} from '@/lib/blog';
import {serviceDetails} from '@/lib/serviceDetails';

// Use the same published-only source as the listing and article routes.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/about', '/services', '/blog', '/contact',
    ...services.filter(service => serviceDetails[service.id]).map(service => `/services/${service.id}`)];
  return [
    ...[...new Set(paths)].map(path => ({url: `${siteOrigin}${path}`})),
    ...getPublishedPosts().map(post => ({url: `${siteOrigin}/blog/${post.slug}`})),
  ];
}
