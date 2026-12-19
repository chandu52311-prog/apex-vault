import type {MarketCode} from './markets';
export type AffiliateLink={productId:string;market:MarketCode;merchant:string;url:string;program:'Amazon'|'CJ'|'Awin';verifiedOn:string};
// Populate with product-specific, approved program links after account activation and validation.
// An unconfigured registry must not offer fake affiliate checkout links.
export const affiliateLinks: AffiliateLink[]=[];
export function affiliateFor(productId:string,market:MarketCode){
 return affiliateLinks.filter(l=>l.productId===productId&&l.market===market&&l.url.startsWith('https://')&&l.verifiedOn);
}
