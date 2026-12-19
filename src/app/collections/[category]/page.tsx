import {notFound} from 'next/navigation';
import CatalogHome from '@/components/CatalogHome';
import {collectionTabs,loadCatalogPage,type Tab} from '@/lib/catalog-page';
export const revalidate=3600;
const titles:Record<Tab,string>={cars:'Luxury cars',bikes:'Premium motorcycles',phones:'Flagship phones',laptops:'Premium laptops',parts:'Performance components'};
export function generateStaticParams(){return collectionTabs.map(category=>({category}))}
export async function generateMetadata({params}:{params:Promise<{category:string}>}){const {category}=await params;return collectionTabs.includes(category as Tab)?{title:titles[category as Tab]+' | Apex Vault',alternates:{canonical:'/collections/'+category}}:{}}
export default async function Collection({params}:{params:Promise<{category:string}>}){const {category}=await params;if(!collectionTabs.includes(category as Tab))notFound();return <CatalogHome {...await loadCatalogPage()} initialTab={category as Tab}/>}
