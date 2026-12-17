import { Code2, Globe, Lightbulb, Sparkles, MonitorCog, GraduationCap, ShoppingBag, Clapperboard, Waves } from 'lucide-react';
export const company = {name:'Khumbu Nuru I.T. Services', email:'khumbunuru@gmail.com', siteUrl:(process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, ''), consultation:'/contact?intent=consultation#inquiry-form'};
export const services = [
{id:'software',title:'Software Development',description:'Purpose-built applications that simplify your workflows and connect your business.',icon:Code2},
{id:'web',title:'Website Development',description:'Fast, accessible websites and web applications designed around your customers.',icon:Globe},
{id:'consulting',title:'IT Consulting',description:'Clear guidance for choosing technology, planning systems, and moving projects forward.',icon:Lightbulb},
{id:'ai',title:'AI & Digital Marketing',description:'Practical AI, thoughtful automation, and digital marketing that support your business goals.',icon:Sparkles},
{id:'support',title:'Hardware & Software Support',description:'Computer setup, software assistance, troubleshooting, and everyday technical support.',icon:MonitorCog},
{id:'training',title:'IT Training',description:'Practical technology learning for individuals, teams, and organizations.',icon:GraduationCap},
{id:'commerce',title:'E-Commerce',description:'Online storefronts, product catalogs, and smoother digital shopping experiences.',icon:ShoppingBag},
{id:'content',title:'Digital Content & Video',description:'Clear visual communication through design, digital content, and video.',icon:Clapperboard},
{id:'engineering',title:'Engineering & Hydropower Software',description:'Specialized software and data tools for engineering, infrastructure, and hydropower workflows.',icon:Waves}
];
export const homeServices=services.filter(service=>service.id!=='web').map(service=>({...service,title:({software:'Software & Web Development',commerce:'E-Commerce Solutions',content:'Digital Content & Design',engineering:'Engineering & Hydropower Software Solutions'} as Record<string,string>)[service.id]??service.title}));
export const objectives:string[]=[]; // Insert the verbatim official Nepali objectives after receiving their source images.

// Replace null with the company's verified HTTPS profile URL.
export const socialProfiles: {platform: 'facebook' | 'instagram' | 'linkedin' | 'youtube'; name: string; url: string | null}[] = [
  {platform:'facebook',name:'Facebook',url:null},
  {platform:'instagram',name:'Instagram',url:null},
  {platform:'linkedin',name:'LinkedIn',url:null},
  {platform:'youtube',name:'YouTube',url:null}
];
