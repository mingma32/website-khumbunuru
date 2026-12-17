import Link from 'next/link';
import type {Metadata} from 'next';
import ConsultationLink from '@/components/ConsultationLink';
import {MapPin,Mountain} from 'lucide-react';
import {services} from '@/lib/content';
import {CTA,ServiceCard} from '@/components/Site';

const seoTitle = 'IT Services in Nepal | Khumbu Nuru I.T. Services';
const seoDescription = 'Khumbu Nuru provides IT services in Nepal, including website development, custom software, AI marketing and IT consulting. Book your free consultation today.';

export const metadata: Metadata = {
  // Use absolute URLs to preserve the homepage canonical's trailing slash.
  metadataBase: null,
  title: {absolute: seoTitle},
  description: seoDescription,
  alternates: {canonical: 'https://www.khamsangtrek.in/'},
  openGraph: {
    title: seoTitle,
    description: seoDescription,
    url: 'https://www.khamsangtrek.in/',
    siteName: 'Khumbu Nuru I.T. Services',
    type: 'website',
    images: [{url: 'https://www.khamsangtrek.in/images/khumbu-nuru-logo.png', alt: 'Khumbu Nuru mountain and circuit logo'}],
  },
  twitter: {
    card: 'summary',
    title: seoTitle,
    description: seoDescription,
    images: ['https://www.khamsangtrek.in/images/khumbu-nuru-logo.png'],
  },
};

export default function Home(){return <>
<section className="hero"><div className="container hero-grid"><div className="hero-copy"><p className="eyebrow">FROM KHUMBU. FOR WHAT COMES NEXT.</p><h1>Practical technology.<br/><span>Himalayan possibility.</span></h1><p className="lead">Websites, software, and everyday IT support for the people building businesses and communities in the Himalayas and beyond.</p><div className="button-row"><ConsultationLink className="button primary">Book a Free Consultation</ConsultationLink><Link href="/services" className="button secondary">Explore Our Services</Link></div><p className="hero-note"><MapPin size={18}/>Khunde village · Solukhumbu, Nepal</p></div><div className="himalayan-panel"><Mountain size={100} strokeWidth={1} aria-hidden="true"/><p className="eyebrow">LOCAL UNDERSTANDING. A WIDER OUTLOOK.</p><h2>Useful ideas.<br/>Built around your world.</h2><p>A clearer way to manage inquiries. Less time repeating paperwork. New skills for your next opportunity.</p><div className="panel-foot">Software · Websites · Support · Learning</div></div></div></section>
<section className="section container"><div className="section-heading"><div><p className="eyebrow">HOW WE CAN HELP</p><h2>Technology that earns<br/>its place in your day.</h2></div><p>Start with the work you want to make easier. We’ll help you choose a useful tool, build a solution, or learn a better way to use what you have.</p></div><div className="service-grid">{services.map(service=><ServiceCard key={service.id} service={service}/>)}</div></section>
<section className="possibilities section"><div className="container"><div className="section-heading"><div><p className="eyebrow">PRACTICAL POSSIBILITIES</p><h2>What could work<br/>better for you?</h2></div><p>These are possible starting points for a conversation, rather than completed client projects. We’ll shape the work around your needs.</p></div><div className="possibility-grid">{[
['Tourism & Hospitality','Keep inquiries in one place.','A lodge or trekking business could share itineraries, answer common questions, and organize booking requests.'],
['Retail & E-Commerce','Know what is on your shelves.','A local shop could organize product records, track stock, or create a catalog customers can browse online.'],
['Education & Training','Make school information easier to find.','A school could share notices and learning resources, while staff build confidence using everyday digital tools.'],
['Organizations & Institutions','Spend less time repeating records.','A community organization could simplify forms, organize documents, and prepare clearer reports.']
].map(([sector,title,copy])=><article key={sector}><p className="eyebrow">{sector}</p><h3>{title}</h3><p>{copy}</p><Link className="text-link" href={'/contact?industry='+encodeURIComponent(sector)+'#inquiry-form'}>Discuss Your Needs</Link></article>)}</div></div></section>
<section className="section container"><p className="eyebrow">WORKING TOGETHER</p><h2>A clear plan, from the first conversation.</h2><div className="process-grid">{[['Understand','Tell us about your daily work, where it gets difficult, and what you want to improve.'],['Recommend','Compare options and agree on scope, costs, and next steps before work begins.'],['Build','Review the solution as it takes shape, with time for feedback and testing.'],['Support','Learn how to use the result and agree on maintenance and further support.']].map(([title,copy])=><div className="process" key={title}><h3>{title}</h3><p>{copy}</p></div>)}</div></section>
<section className="founder-introduction container"><img src="/images/mingma-kanchhi-sherpa.png" width="1254" height="1254" alt="Mingma Kanchhi Sherpa, founder" loading="lazy"/><div><p className="eyebrow">A LOCAL VISION</p><h2>Opportunity should reach<br/>beyond geography.</h2><p>Founder Mingma Kanchhi Sherpa started Khumbu Nuru I.T. Services to make technology more useful and accessible in Himalayan communities, support local talent, and help the region’s IT sector grow.</p><Link href="/about" className="text-link">Meet Mingma and learn about our purpose</Link></div></section><CTA/></>}
