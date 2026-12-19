import { markets, isMarket, type MarketCode } from './markets';

export const marketCities: Partial<Record<MarketCode, string[]>> = {
 US:['New York','Los Angeles','Miami','San Francisco','Dallas','Chicago','Seattle','Las Vegas','Boston','Houston','Washington DC','Austin'],
 GB:['London','Manchester','Birmingham','Edinburgh','Glasgow','Oxford','Cambridge'],
 CA:['Toronto','Vancouver','Montreal','Calgary','Ottawa'], AU:['Sydney','Melbourne','Brisbane','Perth','Adelaide'], NZ:['Auckland','Wellington','Queenstown'],
 DE:['Berlin','Munich','Frankfurt','Hamburg','Düsseldorf','Stuttgart'], FR:['Paris','Nice','Cannes','Lyon','Bordeaux'], IT:['Milan','Rome','Florence','Turin','Venice'],
 ES:['Madrid','Barcelona','Marbella','Valencia'], NL:['Amsterdam','Rotterdam','The Hague'], BE:['Brussels','Antwerp','Ghent'], AT:['Vienna','Salzburg','Innsbruck'],
 CH:['Zurich','Geneva','Basel','Lausanne','Lugano','St. Moritz'], MC:['Monaco','Monte Carlo'], SE:['Stockholm','Gothenburg','Malmö'], NO:['Oslo','Bergen','Stavanger'],
 DK:['Copenhagen','Aarhus'], FI:['Helsinki','Espoo','Tampere'], IE:['Dublin','Cork','Galway'], LU:['Luxembourg City'], JP:['Tokyo','Osaka','Kyoto','Nagoya','Yokohama'],
 KR:['Seoul','Busan','Incheon'], SG:['Singapore'], HK:['Hong Kong','Kowloon'], AE:['Dubai','Abu Dhabi','Sharjah','Ras Al Khaimah'], QA:['Doha','Lusail'],
 SA:['Riyadh','Jeddah','Al Khobar'], IN:['Mumbai','Delhi','Bengaluru','Hyderabad','Chennai','Pune','Ahmedabad','Kolkata','Chandigarh','Kochi','Visakhapatnam','Anantapur'],
 KW:['Kuwait City','Salmiya'], BH:['Manama','Riffa'], OM:['Muscat','Salalah'], TW:['Taipei','Taichung','Kaohsiung'], IL:['Tel Aviv','Jerusalem','Herzliya'],
 PT:['Lisbon','Porto','Cascais'], IS:['Reykjavik'], LI:['Vaduz','Schaan'], CN:['Beijing','Shanghai','Shenzhen','Guangzhou','Hangzhou'], MY:['Kuala Lumpur','Penang','Johor Bahru']
};
export const marketInfo = (code:MarketCode) => markets.find(m=>m[0]===code) ?? markets[0];
export const cityList = (code:MarketCode) => marketCities[code] ?? [];
export function matchCity(code:MarketCode, city:string) {
 const clean=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const aliases:Record<string,string>={bangalore:'Bengaluru', 'new delhi':'Delhi', 'new york city':'New York'};
 const v=aliases[clean(city)]||city;
 return cityList(code).find(c=>clean(c)===clean(v)) ?? '';
}
export function localeMarket(locale:string):MarketCode{
 try {const c=new Intl.Locale(locale).region;return c&&isMarket(c)?c:'OTHER'}catch{return 'OTHER'}
}
// Rounded reference ratios, not live FX or a dealer quotation.
const fx: Record<string,number>={USD:1,GBP:.78,CAD:1.38,AUD:1.52,NZD:1.67,EUR:.92,CHF:.88,SEK:10.4,NOK:10.7,DKK:6.86,JPY:150,KRW:1400,SGD:1.34,HKD:7.8,AED:3.6725,QAR:3.64,SAR:3.75,INR:88,KWD:.307,BHD:.376,OMR:.385,TWD:32,ILS:3.6,ISK:138,CNY:7.2,MYR:4.4};
type Price = {amount:number;currency:string;market:MarketCode;date:string;source:string};
const phoneUS='https://www.apple.com/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/';
const phoneIN='https://www.apple.com/in/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max-the-most-powerful-and-advanced-pro-models-ever/';
const phoneGB='https://www.apple.com/uk/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max-the-most-powerful-and-advanced-pro-models-ever/';
const mac='https://www.apple.com/newsroom/2026/03/apple-introduces-macbook-pro-with-all-new-m5-pro-and-m5-max/';
const macIN='https://www.apple.com/in/newsroom/2026/03/apple-introduces-macbook-pro-with-all-new-m5-pro-and-m5-max/';
const p=(amount:number,currency:string,market:MarketCode,date:string,source:string):Price=>({amount,currency,market,date,source});
const references:Record<string,Price[]>={
 'apple-iphone-16-pro-max-1tb-carbon-edition':[p(1199,'USD','US','Sep 2024','https://www.apple.com/newsroom/2024/09/apple-debuts-iphone-16-pro-and-iphone-16-pro-max/')],
 'samsung-galaxy-s25-ultra-1tb-carbon-edition':[p(1299.99,'USD','US','Jan 2025','https://news.samsung.com/us/samsung-galaxy-s25-series-sets-standard-of-ai-phone-true-ai-companion-unpacked2025/'),p(129999,'INR','IN','Jan 2025','https://news.samsung.com/in/samsung-india-launches-galaxy-s25-series-your-true-ai-companion-pre-order-now-for-exciting-offers')],
 'apple-iphone-17-pro':[p(1099,'USD','US','Sep 2025',phoneUS),p(134900,'INR','IN','Sep 2025',phoneIN),p(1099,'GBP','GB','Sep 2025',phoneGB)],
 'apple-iphone-17-pro-max':[p(1199,'USD','US','Sep 2025',phoneUS),p(149900,'INR','IN','Sep 2025',phoneIN),p(1199,'GBP','GB','Sep 2025',phoneGB)],
 'apple-macbook-pro-14-m5-pro':[p(2199,'USD','US','Mar 2026',mac),p(249900,'INR','IN','Mar 2026',macIN)],
 'apple-macbook-pro-16-m5-max':[p(3899,'USD','US','Mar 2026',mac),p(429900,'INR','IN','Mar 2026',macIN)],
 'ducati-panigale-v4-r-base-spec':[p(49995,'USD','US','MY2026','https://www.ducati.com/us/en/bikes/panigale/panigale-v4-r')],
 'ducati-panigale-v4-r':[p(49995,'USD','US','MY2026','https://www.ducati.com/us/en/bikes/panigale/panigale-v4-r')],
 'bugatti-tourbillon':[p(3800000,'EUR','FR','Jun 2024','https://newsroom.bugatti.com/en/press-releases/the-bugatti-tourbillon-an-automotive-icon-pour-leternite')],
 'porsche-911-gt3-rs-base-spec':[p(223800,'USD','US','Aug 2022 · MY2023','https://pnr-prd2-pub2.newsroom.porsche.com/en_US/2022/products/porsche-911-gt3-rs-world-premiere-29439.html')],
};
export function marketPrice(id:string, market:MarketCode){
 const list=references[id];if(!list)return null;
 const local=list.find(x=>x.market===market);const source=local||list[0];
 const currency=marketInfo(market)[2]||'USD';
 const converted=!local&&currency!==source.currency;
 const amount=converted?source.amount/fx[source.currency]*fx[currency]:source.amount;
 if(!Number.isFinite(amount))return null;
 return {...source,amount,currency,converted,local:Boolean(local),text:new Intl.NumberFormat(market==='IN'?'en-IN':'en-US',{style:'currency',currency,currencyDisplay:'code',maximumFractionDigits:0}).format(Math.round(amount))};
}
// Explicitly country-specific seller routes, not an inventory assertion.
export function regionalPriority(id:string,brand:string,market:MarketCode,category:string){
 if(marketPrice(id,market)?.local)return 2;
 if(brand==='Ducati'&&['US','IN'].includes(market))return 1;
 if(brand==='Apple'&&(market==='GB'||(market==='IN'&&category==='Smartphone')))return 1;
 if(brand==='ASUS'&&market==='IN')return 1;
 return 0;
}
