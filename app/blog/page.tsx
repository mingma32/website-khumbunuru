import type {Metadata} from 'next';
import {PageHero, CTA} from '@/components/Site';
import BlogList from '@/components/BlogList';
import {getPublishedPosts, siteOrigin} from '@/lib/blog';
import './blog.css';

const title = 'Blog | Khumbu Nuru I.T. Services';
const description = 'Practical perspectives on technology, AI, software, websites and digital business.';
const image = `${siteOrigin}/images/khumbu-nuru-logo.png`;
export const metadata: Metadata = {
  title: {absolute: title}, description,
  alternates: {canonical: `${siteOrigin}/blog`},
  openGraph: {title, description, url: `${siteOrigin}/blog`, type: 'website', siteName: 'Khumbu Nuru I.T. Services', images: [{url: image, alt: 'Khumbu Nuru mountain and circuit logo'}]},
  twitter: {card: 'summary', title, description, images: [image]},
};

export default function Blog() {
  return <><PageHero label="IDEAS & INSIGHTS" title="A clearer view of technology." description="Practical perspectives on IT, AI, software, and the digital tools that help businesses move forward."/>
    <section className="section container" aria-label="Published articles"><BlogList posts={getPublishedPosts()}/></section><CTA/></>;
}
