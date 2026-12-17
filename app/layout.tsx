import type { Metadata } from 'next';
import './globals.css';
import './brand.css';
import './identity.css';
import './analytics.css';
import AnalyticsConsent from '@/components/AnalyticsConsent';
import Navbar from '@/components/Navbar';
import ScrollExperience from '@/components/ScrollExperience';
import {Footer} from '@/components/Site';
export const metadata:Metadata={title:{default:'Khumbu Nuru I.T. Services | Practical Technology from the Himalayas',template:'%s | Khumbu Nuru I.T. Services'},metadataBase:new URL('https://website-khumbunuru.vercel.app'),description:'Websites, software, IT support and training from Khunde village, Solukhumbu, Nepal. Practical technology for Himalayan communities and beyond.',openGraph:{title:'Khumbu Nuru I.T. Services',description:'Practical technology. Himalayan possibility.',url:'https://website-khumbunuru.vercel.app',siteName:'Khumbu Nuru I.T. Services',type:'website',images:[{url:'/images/khumbu-nuru-logo.png',alt:'Khumbu Nuru mountain and circuit logo'}]},twitter:{card:'summary',title:'Khumbu Nuru I.T. Services',description:'Practical technology from Khunde village, Nepal.',images:['/images/khumbu-nuru-logo.png']},icons:{icon:{url:'/favicon.png',type:'image/png'},apple:'/favicon.png'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" data-theme="light" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem('khumbu-nuru-theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.classList.toggle('dark',d)}catch(e){}`}}/></head><body><a className="skip-link" href="#main-content">Skip to content</a><Navbar/><ScrollExperience/><main id="main-content" tabIndex={-1}>{children}</main><Footer/><AnalyticsConsent/></body></html>}
