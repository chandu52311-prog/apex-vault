// Private, read-only candidate lookup. Resolution keys are NOT distinct angles.
export async function fetchFlipkartMediaCandidates(id,env=process.env,request=fetch) {
  if(!/^[A-Z0-9]{8,32}$/.test(id))throw new Error('Supply an exact Flipkart product ID');
  if(!env.FLIPKART_AFFILIATE_ID||!env.FLIPKART_AFFILIATE_TOKEN)throw new Error('Flipkart affiliate API configuration missing');
  const url=new URL('https://affiliate-api.flipkart.net/affiliate/1.0/product.json');
  url.searchParams.set('id',id);
  const r=await request(url.href,{headers:{'Fk-Affiliate-Id':env.FLIPKART_AFFILIATE_ID,'Fk-Affiliate-Token':env.FLIPKART_AFFILIATE_TOKEN},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw new Error('Flipkart catalog request failed: HTTP '+r.status);
  const data=await r.json(),item=data.productBaseInfoV1;
  if(item?.productId!==id)throw new Error('Exact Flipkart product ID not returned');
  const sizes=Object.entries(item.imageUrls??{}).flatMap(([size,url])=>{
    try {const u=new URL(url);if(u.protocol!=='https:'||!/(^|\.)(fkcdn\.com|flixcart\.com)$/.test(u.hostname))return [];return [{size,url:u.href}];}catch{return [];}
  });
  // No assumption that sizes represent unique shots, or that the original is HD.
  const original=sizes.find(p=>p.size==='unknown');
  const largest=sizes.filter(p=>/^\d+x\d+$/.test(p.size)).sort((a,b)=>b.size.split('x').map(Number).reduce((x,y)=>x*y)-a.size.split('x').map(Number).reduce((x,y)=>x*y))[0];
  return {productId:id,cardImage:original??largest??null,status:'candidate-only',reportedResolutionCount:sizes.length,maximumDistinctAngles:sizes.length?1:0};
}
