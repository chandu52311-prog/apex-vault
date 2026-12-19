import Link from 'next/link';
import {notFound} from 'next/navigation';
import Footer from '@/components/Footer';
import {guides} from '@/data/guides';
export async function generateStaticParams(){return guides.map(g=>({slug:g.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const g=guides.find(g=>g.slug===slug);return g?{title:g.title+' | Apex Vault',description:g.intro}:{}}
export default async function Guide({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const g=guides.find(g=>g.slug===slug);if(!g)notFound();return <main className="av-site"><article className="av-detail av-guide"><Link href="/guides">← All buying guides</Link><p className="av-kicker mt-8">{g.category}</p><h1 className="av-guide-title">{g.title}</h1><p className="av-guide-intro">{g.intro}</p><p className="av-disclosure">Apex Vault editorial desk · December 2026 · Independent buying guidance, not a hands-on product test.</p>{g.sections.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}<section><h2>Manufacturer references</h2><ul>{g.links.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{title} ↗</a></li>)}</ul></section></article><Footer/></main>}
