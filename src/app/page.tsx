import CatalogHome from '@/components/CatalogHome';
import {loadCatalogPage} from '@/lib/catalog-page';
export const revalidate=3600;
export default async function HomePage(){return <CatalogHome {...await loadCatalogPage()}/>}
