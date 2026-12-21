// Server/CLI only. Never upload retailer images to Sanity or store response
// files; display in a separate Amazon-linked module only after approval.
const authHosts={'3.1':'api.amazon.com','3.2':'api.amazon.co.uk','3.3':'api.amazon.co.jp'};
const asinFormat=/^[A-Z0-9]{10}$/;
export async function fetchAmazonMediaCandidates(asin,env=process.env,request=fetch) {
  if(!asinFormat.test(asin))throw new Error('Supply a manually mapped exact child ASIN');
  const host=authHosts[env.AMAZON_CREATORS_CREDENTIAL_VERSION];
  if(!host||!env.AMAZON_CREATORS_CLIENT_ID||!env.AMAZON_CREATORS_CLIENT_SECRET||!env.AMAZON_ASSOCIATE_TAG)throw new Error('Amazon Creators API configuration missing');
  const tokenResponse=await request('https://'+host+'/auth/o2/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant_type:'client_credentials',client_id:env.AMAZON_CREATORS_CLIENT_ID,client_secret:env.AMAZON_CREATORS_CLIENT_SECRET,scope:'creatorsapi::default'}),redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!tokenResponse.ok)throw new Error('Amazon authentication failed: HTTP '+tokenResponse.status);
  const {access_token}=await tokenResponse.json();
  if(typeof access_token!=='string'||!access_token)throw new Error('Amazon authentication did not return a token');
  const response=await request('https://creatorsapi.amazon/catalog/v1/getItems',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+access_token,'x-marketplace':'www.amazon.in'},body:JSON.stringify({itemIds:[asin],itemIdType:'ASIN',marketplace:'www.amazon.in',partnerTag:env.AMAZON_ASSOCIATE_TAG,resources:['images.primary.large','images.variants.large','itemInfo.title','itemInfo.externalIds']}),redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Amazon catalog request failed: HTTP '+response.status);
  const data=await response.json();
  const item=data.itemsResult?.items?.find(i=>i.asin===asin);
  if(!item||!item.detailPageURL)throw new Error('Exact ASIN not returned');
  const detail=new URL(item.detailPageURL);
  if(detail.protocol!=='https:'||detail.hostname!=='www.amazon.in'||detail.searchParams.get('tag')!==env.AMAZON_ASSOCIATE_TAG||!detail.pathname.includes('/dp/'+asin))throw new Error('Unexpected Amazon affiliate destination');
  const images=[item.images?.primary,...(Array.isArray(item.images?.variants)?item.images.variants:[])].flatMap(i=>{
    const photo=i?.large; if(!photo||typeof photo.url!=='string')return [];
    try{const u=new URL(photo.url);if(u.protocol!=='https:'||!['m.media-amazon.com','images-na.ssl-images-amazon.com'].includes(u.hostname)||!Number.isInteger(photo.width)||!Number.isInteger(photo.height)||photo.width<1||photo.height<1)return [];}catch{return [];}
    return [{url:photo.url,width:photo.width,height:photo.height}];
  }).filter((p,i,a)=>a.findIndex(q=>q.url===p.url)===i);
  return {asin,title:item.itemInfo?.title?.displayValue??'',detailPageURL:detail.href,images,expiresAt:new Date(Date.now()+60*60*1000).toISOString(),status:'candidate-only'};
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
  try{
    const result=await fetchAmazonMediaCandidates(process.argv[2]??'');
    // No persistent image URLs / token / response dump in logs.
    console.log(JSON.stringify({asin:result.asin,candidateCount:result.images.length,dimensions:result.images.map(({width,height})=>({width,height})),status:result.status}));
  }catch(e){console.error(e instanceof Error?e.message:'Request failed');process.exitCode=1;}
}
