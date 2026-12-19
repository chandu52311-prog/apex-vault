import { isMarket } from '@/data/markets';
import { matchCity } from '@/data/marketExperience';
export const dynamic='force-dynamic';
export function GET(request:Request){
 const country=(request.headers.get('x-vercel-ip-country')||'').toUpperCase();
 let city=request.headers.get('x-vercel-ip-city')||'';
 try{city=decodeURIComponent(city)}catch{city=''}
 const market=isMarket(country)?country:country?'OTHER':null;
 return Response.json({market,city:market?matchCity(market,city):''},{headers:{'Cache-Control':'private, no-store'}});
}
