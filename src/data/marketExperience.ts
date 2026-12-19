import { markets, isMarket, type MarketCode } from './markets';

export const indiaCityGroups = {
  "Andhra Pradesh": [
    "Amaravati",
    "Visakhapatnam",
    "Vijayawada",
    "Anantapur",
    "Guntur",
    "Tirupati",
    "Kurnool",
    "Kadapa",
    "Nellore",
    "Kakinada",
    "Rajamahendravaram",
    "Eluru",
    "Ongole",
    "Srikakulam",
    "Vizianagaram",
    "Nandyal",
    "Hindupur",
    "Machilipatnam",
    "Chittoor",
    "Proddatur",
    "Tenali",
    "Bhimavaram",
    "Adoni",
    "Dharmavaram",
    "Puttaparthi",
    "Markapur"
  ],
  "Arunachal Pradesh": [
    "Itanagar",
    "Naharlagun",
    "Pasighat",
    "Tawang"
  ],
  "Assam": [
    "Dispur",
    "Guwahati",
    "Dibrugarh",
    "Silchar",
    "Jorhat",
    "Tezpur",
    "Tinsukia"
  ],
  "Bihar": [
    "Patna",
    "Gaya",
    "Bhagalpur",
    "Muzaffarpur",
    "Darbhanga",
    "Purnia"
  ],
  "Chhattisgarh": [
    "Raipur",
    "Bilaspur",
    "Bhilai",
    "Durg",
    "Korba",
    "Jagdalpur"
  ],
  "Goa": [
    "Panaji",
    "Margao",
    "Vasco da Gama",
    "Mapusa",
    "Ponda"
  ],
  "Gujarat": [
    "Gandhinagar",
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Jamnagar",
    "Bhavnagar",
    "Gandhidham",
    "Anand"
  ],
  "Haryana": [
    "Gurugram",
    "Faridabad",
    "Panchkula",
    "Ambala",
    "Karnal",
    "Hisar",
    "Panipat",
    "Rohtak",
    "Sonipat",
    "Kurukshetra"
  ],
  "Himachal Pradesh": [
    "Shimla",
    "Dharamshala",
    "Solan",
    "Mandi",
    "Manali",
    "Kullu"
  ],
  "Jharkhand": [
    "Ranchi",
    "Jamshedpur",
    "Dhanbad",
    "Bokaro",
    "Deoghar",
    "Hazaribagh"
  ],
  "Karnataka": [
    "Bengaluru",
    "Mysuru",
    "Mangaluru",
    "Hubballi",
    "Dharwad",
    "Belagavi",
    "Kalaburagi",
    "Shivamogga",
    "Udupi",
    "Tumakuru",
    "Ballari",
    "Davangere"
  ],
  "Kerala": [
    "Thiruvananthapuram",
    "Kochi",
    "Kozhikode",
    "Thrissur",
    "Kannur",
    "Kollam",
    "Alappuzha",
    "Palakkad",
    "Kottayam",
    "Malappuram"
  ],
  "Madhya Pradesh": [
    "Bhopal",
    "Indore",
    "Jabalpur",
    "Gwalior",
    "Ujjain",
    "Sagar",
    "Satna",
    "Ratlam"
  ],
  "Maharashtra": [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Nashik",
    "Thane",
    "Navi Mumbai",
    "Chhatrapati Sambhajinagar",
    "Kolhapur",
    "Solapur",
    "Amravati",
    "Satara",
    "Sangli",
    "Latur",
    "Nanded",
    "Jalgaon"
  ],
  "Manipur": [
    "Imphal",
    "Thoubal",
    "Churachandpur"
  ],
  "Meghalaya": [
    "Shillong",
    "Tura",
    "Jowai"
  ],
  "Mizoram": [
    "Aizawl",
    "Lunglei",
    "Champhai"
  ],
  "Nagaland": [
    "Kohima",
    "Dimapur",
    "Mokokchung"
  ],
  "Odisha": [
    "Bhubaneswar",
    "Cuttack",
    "Rourkela",
    "Puri",
    "Sambalpur",
    "Berhampur",
    "Balasore"
  ],
  "Punjab": [
    "Ludhiana",
    "Amritsar",
    "Jalandhar",
    "Patiala",
    "Mohali",
    "Bathinda",
    "Pathankot",
    "Hoshiarpur"
  ],
  "Rajasthan": [
    "Jaipur",
    "Jodhpur",
    "Udaipur",
    "Kota",
    "Ajmer",
    "Bikaner",
    "Alwar",
    "Jaisalmer",
    "Bhilwara"
  ],
  "Sikkim": [
    "Gangtok",
    "Namchi",
    "Gyalshing"
  ],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Tiruppur",
    "Erode",
    "Vellore",
    "Hosur",
    "Thanjavur",
    "Tirunelveli",
    "Thoothukudi",
    "Kanchipuram",
    "Nagercoil"
  ],
  "Telangana": [
    "Hyderabad",
    "Warangal",
    "Karimnagar",
    "Nizamabad",
    "Khammam",
    "Secunderabad",
    "Ramagundam",
    "Mahbubnagar",
    "Nalgonda",
    "Siddipet",
    "Adilabad",
    "Suryapet"
  ],
  "Tripura": [
    "Agartala",
    "Udaipur (Tripura)",
    "Dharmanagar"
  ],
  "Uttar Pradesh": [
    "Lucknow",
    "Kanpur",
    "Noida",
    "Greater Noida",
    "Ghaziabad",
    "Agra",
    "Varanasi",
    "Prayagraj",
    "Meerut",
    "Bareilly",
    "Gorakhpur",
    "Aligarh",
    "Mathura",
    "Moradabad",
    "Ayodhya",
    "Jhansi",
    "Saharanpur"
  ],
  "Uttarakhand": [
    "Dehradun",
    "Gairsain",
    "Haridwar",
    "Rishikesh",
    "Haldwani",
    "Nainital",
    "Roorkee",
    "Rudrapur"
  ],
  "West Bengal": [
    "Kolkata",
    "Howrah",
    "Siliguri",
    "Durgapur",
    "Asansol",
    "Darjeeling",
    "Kharagpur"
  ],
  "Andaman and Nicobar Islands": [
    "Sri Vijaya Puram",
    "Diglipur",
    "Mayabunder"
  ],
  "Chandigarh (shared capital of Punjab and Haryana)": [
    "Chandigarh"
  ],
  "Dadra and Nagar Haveli and Daman and Diu": [
    "Daman",
    "Silvassa",
    "Diu"
  ],
  "Delhi (NCT)": [
    "Delhi",
    "New Delhi"
  ],
  "Jammu and Kashmir": [
    "Srinagar",
    "Jammu",
    "Anantnag",
    "Baramulla"
  ],
  "Ladakh": [
    "Leh",
    "Kargil"
  ],
  "Lakshadweep": [
    "Kavaratti",
    "Agatti",
    "Minicoy"
  ],
  "Puducherry": [
    "Puducherry",
    "Karaikal",
    "Mahe",
    "Yanam"
  ]
};

export const marketCities: Partial<Record<MarketCode, string[]>> = {
 US:['New York','Los Angeles','Miami','San Francisco','Dallas','Chicago','Seattle','Las Vegas','Boston','Houston','Washington DC','Austin','San Diego','San Jose','Palm Beach','Beverly Hills','Scottsdale','Atlanta','Denver','Orlando','Philadelphia','Honolulu'],
 GB:['London','Manchester','Birmingham','Edinburgh','Glasgow','Oxford','Cambridge','Liverpool','Leeds','Bristol','Southampton','Cardiff','Belfast'],
 CA:['Toronto','Vancouver','Montreal','Calgary','Ottawa','Edmonton','Quebec City','Victoria','Mississauga'], AU:['Sydney','Melbourne','Brisbane','Perth','Adelaide','Gold Coast','Canberra','Hobart','Darwin'], NZ:['Auckland','Wellington','Queenstown','Christchurch','Hamilton','Dunedin'],
 DE:['Berlin','Munich','Frankfurt','Hamburg','Düsseldorf','Stuttgart','Cologne','Dresden','Leipzig'], FR:['Paris','Nice','Cannes','Lyon','Bordeaux','Marseille','Toulouse','Strasbourg','Saint-Tropez'], IT:['Milan','Rome','Florence','Turin','Venice','Naples','Bologna','Genoa'],
 ES:['Madrid','Barcelona','Marbella','Valencia','Seville','Bilbao','Palma'], NL:['Amsterdam','Rotterdam','The Hague','Utrecht','Eindhoven'], BE:['Brussels','Antwerp','Ghent','Bruges','Leuven'], AT:['Vienna','Salzburg','Innsbruck'],
 CH:['Zurich','Geneva','Basel','Lausanne','Lugano','St. Moritz','Bern','Lucerne'], MC:['Monaco','Monte Carlo'], SE:['Stockholm','Gothenburg','Malmö','Uppsala'], NO:['Oslo','Bergen','Stavanger','Trondheim'],
 DK:['Copenhagen','Aarhus','Odense'], FI:['Helsinki','Espoo','Tampere','Turku'], IE:['Dublin','Cork','Galway','Limerick'], LU:['Luxembourg City'], JP:['Tokyo','Osaka','Kyoto','Nagoya','Yokohama','Fukuoka','Sapporo','Kobe'],
 KR:['Seoul','Busan','Incheon','Daegu','Daejeon','Jeju'], SG:['Singapore'], HK:['Hong Kong','Kowloon'], AE:['Dubai','Abu Dhabi','Sharjah','Ras Al Khaimah','Ajman','Fujairah','Al Ain'], QA:['Doha','Lusail','Al Wakrah','Al Rayyan'],
 SA:['Riyadh','Jeddah','Al Khobar','Dammam','Medina','Mecca'], IN:Object.values(indiaCityGroups).flat(),
 KW:['Kuwait City','Salmiya','Hawalli','Farwaniya'], BH:['Manama','Riffa'], OM:['Muscat','Salalah','Sohar','Nizwa'], TW:['Taipei','Taichung','Kaohsiung','Tainan','Hsinchu','New Taipei'], IL:['Tel Aviv','Jerusalem','Herzliya','Haifa'],
 PT:['Lisbon','Porto','Cascais','Faro','Braga'], IS:['Reykjavik','Akureyri'], LI:['Vaduz','Schaan'], CN:['Beijing','Shanghai','Shenzhen','Guangzhou','Hangzhou','Chengdu','Chongqing','Nanjing','Suzhou','Xi’an','Wuhan'], MY:['Kuala Lumpur','Penang','Johor Bahru','Kota Kinabalu','Kuching','Ipoh'],
 CZ:["Prague", "Brno", "Ostrava", "Karlovy Vary"],
 PL:["Warsaw", "Kraków", "Wrocław", "Gdańsk", "Poznań", "Łódź"],
 GR:["Athens", "Thessaloniki", "Heraklion", "Mykonos", "Patras"],
 CY:["Nicosia", "Limassol", "Larnaca", "Paphos"],
 MT:["Valletta", "Sliema", "St Julian’s", "Birkirkara"],
 HR:["Zagreb", "Split", "Dubrovnik", "Rijeka"],
 SI:["Ljubljana", "Maribor", "Koper"],
 SK:["Bratislava", "Košice", "Žilina"],
 EE:["Tallinn", "Tartu", "Pärnu"],
 LV:["Riga", "Jūrmala", "Liepāja"],
 LT:["Vilnius", "Kaunas", "Klaipėda"],
 HU:["Budapest", "Debrecen", "Szeged"],
 RO:["Bucharest", "Cluj-Napoca", "Timișoara", "Constanța"],
 BG:["Sofia", "Plovdiv", "Varna", "Burgas"],
 AD:["Andorra la Vella", "Escaldes-Engordany"],
 SM:["San Marino", "Serravalle", "Borgo Maggiore"],
 TR:["Istanbul", "Ankara", "Izmir", "Antalya", "Bodrum", "Bursa"],
 TH:["Bangkok", "Phuket", "Chiang Mai", "Pattaya", "Hua Hin"],
 ID:["Jakarta", "Surabaya", "Bandung", "Denpasar", "Medan"],
 PH:["Manila", "Makati", "Taguig", "Quezon City", "Cebu City", "Davao City"],
 VN:["Hanoi", "Ho Chi Minh City", "Da Nang", "Hai Phong"],
 MX:["Mexico City", "Monterrey", "Guadalajara", "Cancún", "Puebla", "Tijuana"],
 BR:["São Paulo", "Rio de Janeiro", "Brasília", "Belo Horizonte", "Curitiba", "Florianópolis"],
 CL:["Santiago", "Viña del Mar", "Valparaíso", "Concepción"],
 CO:["Bogotá", "Medellín", "Cali", "Cartagena", "Barranquilla"],
 PE:["Lima", "Arequipa", "Cusco", "Trujillo"],
 AR:["Buenos Aires", "Córdoba", "Rosario", "Mendoza"],
 ZA:["Johannesburg", "Cape Town", "Pretoria", "Durban", "Sandton", "Stellenbosch"],
 MU:["Port Louis", "Grand Baie", "Curepipe"],
 SC:["Victoria", "Beau Vallon"],
 BN:["Bandar Seri Begawan", "Kuala Belait"],
 MO:["Macao", "Taipa", "Cotai"],
 KZ:["Astana", "Almaty", "Shymkent"],
 UY:["Montevideo", "Punta del Este"],
 CR:["San José", "Escazú", "Santa Ana"],
 PA:["Panama City", "David"],
 BS:["Nassau", "Freeport"],
 BB:["Bridgetown", "Holetown"],
 BM:["Hamilton", "St George’s"],
 KY:["George Town", "West Bay"]
};
export const marketInfo = (code:MarketCode) => markets.find(m=>m[0]===code) ?? markets[0];
export const cityList = (code:MarketCode) => marketCities[code] ?? [];
export function cityGroups(code:MarketCode): [string,string[]][] {
 return code==='IN'?Object.entries(indiaCityGroups):[['',cityList(code)]];
}
export const cityLabel = (city:string) => city==='Visakhapatnam'?'Visakhapatnam (Vizag)':city==='Sri Vijaya Puram'?'Sri Vijaya Puram (Port Blair)':city;
export function matchCity(code:MarketCode, city:string) {
 const clean=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const aliases:Record<string,string>={bangalore:'Bengaluru', vizag:'Visakhapatnam','visakhapatnam (vizag)':'Visakhapatnam', anantapuramu:'Anantapur', rajahmundry:'Rajamahendravaram', 'port blair':'Sri Vijaya Puram', gurgaon:'Gurugram', bombay:'Mumbai', madras:'Chennai', calcutta:'Kolkata', cochin:'Kochi', trivandrum:'Thiruvananthapuram', mysore:'Mysuru', mangalore:'Mangaluru', allahabad:'Prayagraj', pondicherry:'Puducherry', aurangabad:'Chhatrapati Sambhajinagar', 'new york city':'New York'};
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
export type RateSnapshot = {rates:Record<string,number>;updatedAt:string};
export function marketPrice(id:string, market:MarketCode, snapshot?:RateSnapshot){
 const list=references[id];if(!list)return null;
 const local=list.find(x=>x.market===market);const source=local||list[0];
 const desired=marketInfo(market)[2]||'USD';
 const wantsConversion=!local&&desired!==source.currency;
 const rate=(rates:Record<string,number>)=>rates[desired]/rates[source.currency];
 const liveRate=snapshot?rate(snapshot.rates):NaN;
 const fixedRate=rate(fx);
 const daily=wantsConversion&&Number.isFinite(liveRate)&&liveRate>0;
 const converted=wantsConversion&&(daily||(Number.isFinite(fixedRate)&&fixedRate>0));
 const currency=converted?desired:source.currency;
 const amount=converted?source.amount*(daily?liveRate:fixedRate):source.amount;
 const digits=new Intl.NumberFormat('en-US',{style:'currency',currency}).resolvedOptions().maximumFractionDigits;
 return {...source,amount,currency,converted,local:Boolean(local),currencyMatches:currency===desired,fxDate:daily?snapshot!.updatedAt:null,text:new Intl.NumberFormat(market==='IN'?'en-IN':'en-US',{style:'currency',currency,currencyDisplay:'code',maximumFractionDigits:digits===0?0:2}).format(amount)};
}
export type MarketPrice = NonNullable<ReturnType<typeof marketPrice>>;
export type PriceBook = Record<string,MarketPrice>;
export function priceBook(market:MarketCode,snapshot?:RateSnapshot):PriceBook{
 return Object.fromEntries(Object.keys(references).map(id=>[id,marketPrice(id,market,snapshot)!]));
}
// Explicitly country-specific seller routes, not an inventory assertion.
export function regionalPriority(id:string,brand:string,market:MarketCode,category:string){
 if(marketPrice(id,market)?.local)return 2;
 if(brand==='Ducati'&&['US','IN'].includes(market))return 1;
 if(brand==='Apple'&&(market==='GB'||(market==='IN'&&category==='Smartphone')))return 1;
 if(brand==='ASUS'&&market==='IN')return 1;
 return 0;
}
