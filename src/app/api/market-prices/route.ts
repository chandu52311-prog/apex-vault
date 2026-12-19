import {isMarket} from '@/data/markets';
import {priceBook,type RateSnapshot} from '@/data/marketExperience';

export async function GET(request:Request){
 const market=new URL(request.url).searchParams.get('market')||'';
 if(!isMarket(market))return Response.json({error:'Unsupported market'},{status:400});
 let snapshot:RateSnapshot|undefined;
 try{
  const res=await fetch('https://open.er-api.com/v6/latest/USD',{next:{revalidate:3600},signal:AbortSignal.timeout(5000)});
  if(res.ok){
   const data=await res.json();
   const date=new Date(data.time_last_update_unix*1000);
   const age=Date.now()-date.getTime();
   if(data.result==='success'&&data.base_code==='USD'&&data.rates?.USD===1&&age>=-300000&&age<3*86400000){
    const rates=Object.fromEntries(Object.entries(data.rates).filter(([,v])=>typeof v==='number'&&Number.isFinite(v)&&v>0)) as Record<string,number>;
    snapshot={rates,updatedAt:date.toISOString().slice(0,10)};
   }
  }
 }catch{/* No upstream rates: show explicitly labeled fixed estimates or source currency. */}
 // Return converted product prices, not a redistribution of the raw FX feed.
 return Response.json({market,prices:priceBook(market,snapshot)},{headers:{'Cache-Control':snapshot?'public, s-maxage=3600, stale-while-revalidate=300':'public, s-maxage=60'}});
}
