import Link from 'next/link';
import Footer from '@/components/Footer';
import {guides} from '@/data/guides';
export const metadata={title:'Luxury buying and ownership guides | Apex Vault',description:'Practical independent guides to premium cars, motorcycles, technology and performance components.'};
export default function Guides(){return <main className="av-site"><section className="av-detail"><Link href="/">← Apex Vault</Link><h1 className="av-guide-title">Luxury buying guides</h1><p>Independent editorial guidance for research, comparison and ownership decisions.</p><div className="av-grid mt-8">{guides.map(g=><Link className="av-card p-6" key={g.slug} href={'/guides/'+g.slug}><p className="av-kicker">{g.category}</p><h2 className="text-xl mt-3 mb-3">{g.title}</h2><p className="text-sm text-neutral-400">{g.intro}</p><p className="mt-5 text-amber-200">Read guide ↗</p></Link>)}</div></section><Footer/></main>}
