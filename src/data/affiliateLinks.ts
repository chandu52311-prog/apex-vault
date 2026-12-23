import type {MarketCode} from './markets';
export type AffiliateLink={productId:string;market:MarketCode;merchant:string;url:string;program:'Amazon'|'Flipkart'|'CJ'|'Awin';verifiedOn:string;approvedHost:string;destinationEvidence:string};
// Populate with product-specific, approved program links after account activation and validation.
// An unconfigured registry must not offer fake affiliate checkout links.
export const affiliateLinks: AffiliateLink[]=[];
const amazonHosts:Partial<Record<MarketCode,string>>={IN:'www.amazon.in',US:'www.amazon.com',GB:'www.amazon.co.uk',CA:'www.amazon.ca',AU:'www.amazon.com.au',DE:'www.amazon.de',FR:'www.amazon.fr',JP:'www.amazon.co.jp',SG:'www.amazon.sg',AE:'www.amazon.ae'};
function safeHttps(value:string){
 try {const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password&&!url.port?url:null} catch {return null}
}
export function validAffiliateDestination(link:AffiliateLink,productId:string,market:MarketCode,today=new Date().toISOString().slice(0,10)){
 if(!productId||link.productId!==productId||link.market!==market||typeof link.merchant!=='string'||!link.merchant.trim()||typeof link.approvedHost!=='string')return false;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(link.verifiedOn)||link.verifiedOn>today)return false;
 const date=new Date(link.verifiedOn+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==link.verifiedOn)return false;
 const url=safeHttps(link.url),evidence=safeHttps(link.destinationEvidence);
 if(!url||!evidence||url.hostname!==link.approvedHost.toLowerCase())return false;
 if(link.program==='Amazon')return url.hostname===amazonHosts[market];
 if(link.program==='Flipkart')return market==='IN'&&url.hostname==='www.flipkart.com';
 // Partner redirects must be manually reviewed against an approved destination; no guessed program links.
 return link.program==='CJ'||link.program==='Awin';
}
export function affiliateFor(productId:string,market:MarketCode){
 return affiliateLinks.filter(link=>validAffiliateDestination(link,productId,market));
}

// Owner-confirmed tracking ID for Amazon.in only. Search pages are deliberately
// labeled as search results, not exact SKU offers or stock confirmations.
export const AMAZON_INDIA_TRACKING_ID = 'apexvault-21';
export function amazonIndiaSearch({market,kind,brand,model,collector=false}:{
 market:MarketCode;kind:string;brand:string;model:string;collector?:boolean;
}):string|null{
 if(market!=='IN'||kind!=='gadget'||collector)return null;
 const cleanBrand=brand.trim(),cleanModel=model.trim();
 if(!cleanBrand||!cleanModel||cleanModel==='Luxury item')return null;
 const query=cleanModel.toLowerCase().startsWith(cleanBrand.toLowerCase()+' ')?cleanModel:cleanBrand+' '+cleanModel;
 const url=new URL('https://www.amazon.in/s');
 url.searchParams.set('k',query);
 url.searchParams.set('tag',AMAZON_INDIA_TRACKING_ID);
 return url.toString();
}
