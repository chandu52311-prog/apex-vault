export const markets = [
 ['US','United States','USD'], ['GB','United Kingdom','GBP'], ['CA','Canada','CAD'], ['AU','Australia','AUD'], ['NZ','New Zealand','NZD'],
 ['DE','Germany','EUR'], ['FR','France','EUR'], ['IT','Italy','EUR'], ['ES','Spain','EUR'], ['NL','Netherlands','EUR'], ['BE','Belgium','EUR'], ['AT','Austria','EUR'], ['CH','Switzerland','CHF'], ['MC','Monaco','EUR'], ['SE','Sweden','SEK'], ['NO','Norway','NOK'], ['DK','Denmark','DKK'], ['FI','Finland','EUR'], ['IE','Ireland','EUR'], ['LU','Luxembourg','EUR'],
 ['JP','Japan','JPY'], ['KR','South Korea','KRW'], ['SG','Singapore','SGD'], ['HK','Hong Kong','HKD'], ['AE','United Arab Emirates','AED'], ['QA','Qatar','QAR'], ['SA','Saudi Arabia','SAR'], ['IN','India','INR'], ['KW','Kuwait','KWD'], ['BH','Bahrain','BHD'], ['OM','Oman','OMR'], ['TW','Taiwan','TWD'], ['IL','Israel','ILS'], ['PT','Portugal','EUR'], ['IS','Iceland','ISK'], ['LI','Liechtenstein','CHF'], ['CN','China','CNY'], ['MY','Malaysia','MYR'], ["CZ", "Czechia", "CZK"],
 ["PL", "Poland", "PLN"],
 ["GR", "Greece", "EUR"],
 ["CY", "Cyprus", "EUR"],
 ["MT", "Malta", "EUR"],
 ["HR", "Croatia", "EUR"],
 ["SI", "Slovenia", "EUR"],
 ["SK", "Slovakia", "EUR"],
 ["EE", "Estonia", "EUR"],
 ["LV", "Latvia", "EUR"],
 ["LT", "Lithuania", "EUR"],
 ["HU", "Hungary", "HUF"],
 ["RO", "Romania", "RON"],
 ["BG", "Bulgaria", "EUR"],
 ["AD", "Andorra", "EUR"],
 ["SM", "San Marino", "EUR"],
 ["TR", "Türkiye", "TRY"],
 ["TH", "Thailand", "THB"],
 ["ID", "Indonesia", "IDR"],
 ["PH", "Philippines", "PHP"],
 ["VN", "Vietnam", "VND"],
 ["MX", "Mexico", "MXN"],
 ["BR", "Brazil", "BRL"],
 ["CL", "Chile", "CLP"],
 ["CO", "Colombia", "COP"],
 ["PE", "Peru", "PEN"],
 ["AR", "Argentina", "ARS"],
 ["ZA", "South Africa", "ZAR"],
 ["MU", "Mauritius", "MUR"],
 ["SC", "Seychelles", "SCR"],
 ["BN", "Brunei", "BND"],
 ["MO", "Macao", "MOP"],
 ["KZ", "Kazakhstan", "KZT"],
 ["UY", "Uruguay", "UYU"],
 ["CR", "Costa Rica", "CRC"],
 ["PA", "Panama", "USD"],
 ["BS", "Bahamas", "BSD"],
 ["BB", "Barbados", "BBD"],
 ["BM", "Bermuda", "BMD"],
 ["KY", "Cayman Islands", "KYD"],
 ['OTHER','Other markets','']
] as const;
export type MarketCode = typeof markets[number][0];
export const isMarket = (v: string): v is MarketCode => markets.some(m=>m[0]===v);

const dealer: Record<string,string> = {
  Porsche:'https://www.porsche.com/international/locations-and-contact/',
  'Aston Martin':'https://www.astonmartin.com/dealers',
  'Rolls-Royce':'https://www.rolls-roycemotorcars.com/en_US/information/contact-rolls-royce.html',
  Lamborghini:'https://www.lamborghini.com/en-en/dealerships',
  Ducati:'https://www.ducati.com/ww/en/dealers',
};
const configuration: Record<string,string> = {
  Porsche:'https://www.porsche.com/international/models/',
  Lamborghini:'https://configurator.lamborghini.com/configurator/',
  Ducati:'https://configurator.ducati.com/bikes/ww/en/model',
};
export function dealerLink(brand:string,market:MarketCode) {
 if(brand==='Ducati' && market==='US') return {url:'https://www.ducati.com/us/en/test-ride',label:'Request a test ride'};
 if(brand==='Ducati' && market==='IN') return {url:'https://www.ducati.com/in/en/dealers',label:'Find a dealer / request a ride'};
 return dealer[brand] ? {url:dealer[brand],label:'Find an authorized dealer'} : null;
}
export function configurationLink(brand:string) {return configuration[brand] ?? null;}

export function officialStore(brand:string,market:MarketCode,device:string){
 if(brand==='Apple'){
   if(market==='GB')return 'https://www.apple.com/uk/store';
   if(market==='IN'&&device==='Smartphone')return 'https://www.apple.com/in/shop/buy-iphone';
   return 'https://www.apple.com/choose-country-region/';
 }
 if(brand==='ASUS')return market==='IN'?'https://www.asus.com/in/store/':'https://www.asus.com/store.html';
 if(brand==='Lenovo'&&['IN','SG','AU','JP','KR','HK','NZ'].includes(market))return 'https://locate.lenovo.com/';
 return null;
}
