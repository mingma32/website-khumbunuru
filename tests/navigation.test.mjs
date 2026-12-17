import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {test} from 'node:test';
import {moduleUrl} from './helpers/render.mjs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const root=resolve(import.meta.dirname,'..');
const {services,company}=await import(moduleUrl('lib/content.ts'));
const {getPublishedPosts}=await import(moduleUrl('lib/blog.ts'));
const {ServiceCard,CTA,Footer}=await import(moduleUrl('components/Site.tsx'));
const {default:Navbar}=await import(moduleUrl('components/Navbar.tsx'));
const {default:Contact}=await import(moduleUrl('app/contact/page.tsx'));
const {default:ServiceDetail}=await import(moduleUrl('app/services/[slug]/page.tsx'));
const {default:sitemap}=await import(moduleUrl('app/sitemap.ts'));

test('sitemap contains each public route exactly once on the final www domain',()=>{
  const urls=sitemap().map(entry=>entry.url);
  const paths=['/','/about','/services','/blog','/contact',...services.map(service=>'/services/'+service.id),...getPublishedPosts().map(post=>'/blog/'+post.slug)];
  assert.deepEqual(urls,paths.map(path=>'https://www.khamsangtrek.in'+path));
  assert.equal(new Set(urls).size,urls.length);
  for(const url of urls){
    const parsed=new URL(url);
    assert.equal(parsed.search,'');
    assert.equal(parsed.hash,'');
    assert.doesNotMatch(parsed.pathname,/^\/(admin|internal|api|callback|signin-with-chatgpt|signout-with-chatgpt)(\/|$)/);
  }
  const robots=readFileSync(resolve(root,'app/robots.txt'),'utf8');
  assert.match(robots,/^Sitemap: https:\/\/www\.khamsangtrek\.in\/sitemap\.xml$/m);
});

const html=node=>renderToStaticMarkup(node);

function assertValidLinks(markup){
  const paths=new Set(['/','/about','/services','/blog','/contact',...services.map(s=>'/services/'+s.id),...getPublishedPosts().map(p=>'/blog/'+p.slug)]);
  for(const match of markup.matchAll(/<a\b[^>]*href="([^"]+)"/g)){
    const href=match[1].replaceAll('&amp;','&');
    if(!href.startsWith('/'))continue;
    const url=new URL(href,'https://example.test');
    assert.ok(paths.has(url.pathname),`Unresolved destination: ${href}`);
    const service=url.searchParams.get('service');
    if(service)assert.ok(services.some(s=>s.title===service),`Unknown inquiry service: ${service}`);
  }
}

test('every service opens a real detail route, with no nested links',async()=>{
  for(const service of services){
    const card=html(createElement(ServiceCard,{service}));
    assert.match(card,new RegExp('^<a[^>]+href="/services/'+service.id+'"'));
    assert.equal((card.match(/<a\b/g)||[]).length,1);
    assertValidLinks(html(await ServiceDetail({params:Promise.resolve({slug:service.id})})));
  }
});

test('navigation and footer resolve destinations; mobile menu is native HTML',()=>{
  const header=html(createElement(Navbar));
  assert.match(header,/<details class="mobile-navigation"><summary/);
  assert.match(header,/href="\/contact\?intent=consultation#inquiry-form"/);
  assertValidLinks(header+html(createElement(CTA))+html(createElement(Footer)));
  assert.doesNotMatch(html(createElement(Footer)),/social-pending/);
});

test('consultation and service choices are present before client JavaScript runs',async()=>{
  const consultation=html(await Contact({searchParams:Promise.resolve({intent:'consultation'})}));
  assert.match(consultation,/<option selected="">Free Consultation<\/option>/);
  const formTag=consultation.match(/<form[^>]+>/)?.[0];
  assert.ok(formTag);
  assert.match(formTag,/method="POST"/);
  assert.match(formTag,/action="https:\/\/formsubmit.co\/khumbunuru@gmail.com"/);
  assert.match(formTag,/target="_blank"/); // Native fallback leaves the embedding frame.
  assert.match(consultation,/href="mailto:khumbunuru@gmail.com"[^>]*class="button secondary"/);
  const service=html(await Contact({searchParams:Promise.resolve({service:services[0].title})}));
  assert.ok(service.includes('<option selected="">'+services[0].title.replaceAll('&','&amp;')+'</option>'));
  assert.ok(company.consultation.endsWith('#inquiry-form'));
});


test('native successful return renders the same complete thank-you panel',async()=>{
  const success=html(await Contact({searchParams:Promise.resolve({submitted:'1'})}));
  assert.match(success,/Thank you for filling out the form\./);
  assert.doesNotMatch(success,/<form\b/);
  assertValidLinks(success);
});
