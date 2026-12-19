import type {MarketCode} from './markets';
export type AffiliateLink={productId:string;market:MarketCode;merchant:string;url:string;program:'Amazon'|'CJ'|'Awin';verifiedOn:string};
// Populate with product-specific, approved program links after account activation and validation.
// An unconfigured registry must not offer fake affiliate checkout links.
export const affiliateLinks: AffiliateLink[]=[];
export function affiliateFor(productId:string,market:MarketCode){
 return affiliateLinks.filter(l=>l.productId===productId&&l.market===market&&l.url.startsWith('https://')&&l.verifiedOn);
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
