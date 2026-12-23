export type CatalogRecord = Record<string, unknown>;
export type CatalogKind = 'car' | 'bike' | 'gadget';
export type DeviceKind = 'phones' | 'laptops';
const vehicleSuffix = /\s+(?:Base Spec|Carbon Package|Track Edition|Atelier Bespoke|Launch Edition|Weissach\s*\/\s*Performance|Nero Nemesis|Rosso Corsa|Collector Series|Final Edition|Studio Spec|Touring Spec|GT Spec|Black Badge|SV Bespoke|Competition|Performante|Ultimae|Speciale|Pista)$/i;
const laptopSuffix = /\s+\((?:64GB\/2TB|128GB\/4TB|Studio Pro|Creator Max|Enterprise|Founder Spec|V2|OLED Edition|Pro X|Ultimate)\)$/i;
const phoneSuffix = /\s+-\s+(?:Titanium Gold|Obsidian Black|Natural Titanium|Emerald Ceramic|Cobalt Blue|Desert Titanium|Silver Shadow|Carbon Edition|Collector Box|Global Unlocked)$/i;
const text = (value: unknown) => String(value ?? '').trim();
export function deviceKind(row: CatalogRecord): DeviceKind | null {
  const category = text(row.category).toLowerCase();
  if (/\b(smartphone|phone|mobile)\b/.test(category)) return 'phones';
  if (/\b(laptop|notebook|workstation|ultrabook)\b/.test(category)) return 'laptops';
  const name = [row.model_name, row.device_type, row.product_type].map(text).join(' ').toLowerCase();
  if (/\b(iphone|smartphone|phone|galaxy|pixel|xperia)\b/.test(name)) return 'phones';
  if (/\b(macbook|laptop|notebook|thinkpad|workstation)\b/.test(name)) return 'laptops';
  return null;
}
export function modelName(row: CatalogRecord, kind: CatalogKind): string {
  const model = text(row.model_name);
  if (kind === 'gadget') return model.replace(laptopSuffix, '').replace(phoneSuffix, '')
    .replace(/\s+(?:1TB|512GB|Extreme|Flagship|Studio|Creator|Workstation|Special|Leica Edition|Zeiss Edition|Porsche Design|Apex Edition|Mercury Edition|Pro Edition)$/i, m => m.trim() === 'Pro Edition' ? ' Pro' : '')
    .replace('MacBook Pro 16 M4 Max', 'MacBook Pro 16 (M4 family)');
  return model.replace(vehicleSuffix, '');
}
const brandSites: Record<string,string> = {
  'aston martin':'https://www.astonmartin.com/', 'bentley':'https://www.bentleymotors.com/',
  'ferrari':'https://www.ferrari.com/', 'lamborghini':'https://www.lamborghini.com/',
  'mclaren':'https://cars.mclaren.com/', 'porsche':'https://www.porsche.com/',
  'rolls-royce':'https://www.rolls-roycemotorcars.com/', 'ducati':'https://www.ducati.com/',
  'bmw':'https://www.bmw-motorrad.com/', 'kawasaki':'https://www.kawasaki.com/',
  'aprilia':'https://www.aprilia.com/', 'mv agusta':'https://www.mvagusta.com/',
  'yamaha':'https://www.yamaha-motor.eu/', 'honda':'https://www.honda.com/',
  'triumph':'https://www.triumphmotorcycles.com/', 'indian':'https://www.indianmotorcycle.com/',
  'apple':'https://www.apple.com/', 'samsung':'https://www.samsung.com/', 'google':'https://store.google.com/',
  'asus':'https://www.asus.com/', 'razer':'https://www.razer.com/', 'msi':'https://www.msi.com/',
  'dell':'https://www.dell.com/', 'lenovo':'https://www.lenovo.com/', 'alienware':'https://www.dell.com/',
  'hp':'https://www.hp.com/', 'oneplus':'https://www.oneplus.com/', 'xiaomi':'https://www.mi.com/',
  'sony':'https://www.sony.com/', 'honor':'https://www.honor.com/', 'vivo':'https://www.vivo.com/',
};
// Exact normalized model references; not evidence of local stock, trim, year or image rights.
const modelSites: Record<string,string> = {
  'ducati panigale v4 r':'https://www.ducati.com/in/en/bikes/panigale/panigale-v4-r-2026',
  'apple iphone 16 pro max':'https://support.apple.com/en-us/121032',
  'apple macbook pro 16 (m4 family)':'https://support.apple.com/en-in/121554',
  'samsung galaxy s25 ultra':'https://www.samsung.com/in/smartphones/galaxy-s25-ultra/',
  'asus proart p16':'https://www.asus.com/in/laptops/for-creators/proart/',
  'porsche 911 gt3 rs':'https://www.porsche.com/international/models/911/911-gt3-rs/911-gt3-rs/',
  'bugatti tourbillon':'https://newsroom.bugatti.com/press-releases/the-bugatti-tourbillon-an-automotive-icon-pour-leternite',
  'mclaren 750s coupe':'https://www.mclaren.com/cars/gl_en/750s',
  'kawasaki ninja h2r':'https://www.kawasaki.com/EN-US/motorcycle/ninja/hypersport/ninja-h2r',
  'lamborghini huracan sto':'https://www.lamborghini.com/en-en/history/huracan-sto',
  'lamborghini revuelto':'https://www.lamborghini.com/en-en/models/revuelto-models/revuelto',
  'xiaomi 15 ultra':'https://www.mi.com/global/product/xiaomi-15-ultra/specs/',
};
export function manufacturerUrl(row: CatalogRecord): string | undefined {
  return modelSites[photoKey(row)] ?? brandSites[text(row.brand).toLowerCase()];
}
const photoOverrides: Record<string, [string,string,string,string]> = {
  'Lamborghini Huracan STO': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Hurac%C3%A1n_STO.jpg/960px-Hurac%C3%A1n_STO.jpg','Mathious Ier · CC0','https://commons.wikimedia.org/wiki/File:Hurac%C3%A1n_STO.jpg','https://creativecommons.org/publicdomain/zero/1.0/'],
  'McLaren 750S Coupe': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/McLaren_750S_2024.jpg/960px-McLaren_750S_2024.jpg','Calreyn88 · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:McLaren_750S_2024.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
  'Apple iPhone 16 Pro Max': ['https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/IPhone_16_Pro_Max_White_256g.jpg/960px-IPhone_16_Pro_Max_White_256g.jpg','茅野ふたば · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:IPhone_16_Pro_Max_White_256g.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
  'Samsung Galaxy S25 Ultra': ['https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Samsung_Galaxy_S25_Ultra.jpg/1280px-Samsung_Galaxy_S25_Ultra.jpg','Jakub CA · CC BY 4.0','https://commons.wikimedia.org/wiki/File:Samsung_Galaxy_S25_Ultra.jpg','https://creativecommons.org/licenses/by/4.0/'],
  'Apple MacBook Pro 16 (M4 family)': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/MacBook_Pro_%2816-inch%2C_M4_Pro%2C_Silver%29.jpg/960px-MacBook_Pro_%2816-inch%2C_M4_Pro%2C_Silver%29.jpg','AzureSaturn · CC0 · M4 Pro pictured','https://commons.wikimedia.org/wiki/File:MacBook_Pro_(16-inch,_M4_Pro,_Silver).jpg','https://creativecommons.org/publicdomain/zero/1.0/'],
  'OnePlus Open': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/OnePlus_Open.jpg/960px-OnePlus_Open.jpg','Miyako Fujimiya · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:OnePlus_Open.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
};
const verifiedPhotos: Record<string,[string,string,string,string]> = {
  "ferrari sf90 stradale": [
    "/catalog-photos/ferrari-sf90-stradale.webp",
    "Calreyn88 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Ferrari_SF90_Stradale_1.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "ferrari 296 gtb": [
    "/catalog-photos/ferrari-296-gtb.webp",
    "MrWalkr · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Ferrari_296_GTB.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "lamborghini revuelto": [
    "/catalog-photos/lamborghini-revuelto.webp",
    "Charles from Port Chester, New York · CC BY 2.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_(2024)_(53622083054).jpg",
    "https://creativecommons.org/licenses/by/2.0"
  ],
  "lamborghini huracan sto": [
    "/catalog-photos/lamborghini-huracan-sto.webp",
    "Mathious Ier · CC0 · resized",
    "https://commons.wikimedia.org/wiki/File:Hurac%C3%A1n_STO.jpg",
    "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
  ],
  "mclaren 750s coupe": [
    "/catalog-photos/mclaren-750s-coupe.webp",
    "Calreyn88 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:McLaren_750S_2024.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "porsche 911 gt3 rs": [
    "/catalog-photos/porsche-911-gt3-rs.webp",
    "Calreyn88 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Porsche_911_GT3_RS_992_1.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "porsche 911 turbo s": [
    "/catalog-photos/porsche-911-turbo-s.webp",
    "Calreyn88 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:2024_Porsche_911_992_Turbo_S_(13270).jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "rolls-royce spectre": [
    "/catalog-photos/rolls-royce-spectre.webp",
    "Maxhdtenda · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Rolls-Royce_Spectre_IMG01.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "aston martin vantage f1 edition": [
    "/catalog-photos/aston-martin-vantage-f1-edition.webp",
    "Alexander Migl · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Aston_Martin_Vantage_F1_Edition_1X7A6307.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "bentley continental gt speed": [
    "/catalog-photos/bentley-continental-gt-speed.webp",
    "Clemens Vasters from Viersen, Germany, Germany · CC BY 2.0 · Earlier generation pictured · resized",
    "https://commons.wikimedia.org/wiki/File:Bentley_Continental_GT_Speed_(52576088081).jpg",
    "https://creativecommons.org/licenses/by/2.0"
  ],
  "bugatti tourbillon": [
    "/catalog-photos/bugatti-tourbillon.webp",
    "MrWalkr · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Bugatti_Tourbillon.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "pagani utopia roadster": [
    "/catalog-photos/pagani-utopia-roadster.webp",
    "Matti Blume · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Pagani_Utopia_Roadster,_Auto_2024,_Zurich_(PANA1014).jpg",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en"
  ],
  "rimac nevera": [
    "/catalog-photos/rimac-nevera.webp",
    "MrWalkr · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:2021_Rimac_Nevera.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "rimac nevera r": [
    "/catalog-photos/rimac-nevera-r.webp",
    "Alexander-93 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Rimac_Nevera_R_Auto_Zuerich_2024_DSC_6340.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "koenigsegg jesko absolut": [
    "/catalog-photos/koenigsegg-jesko-absolut.webp",
    "Calreyn88 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:2023_Koenigsegg_Jesko_Absolut.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "koenigsegg gemera": [
    "/catalog-photos/koenigsegg-gemera.webp",
    "Calreyn88 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Koenigsegg_Gemera_2025.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "ducati panigale v4 r": [
    "/catalog-photos/ducati-panigale-v4-r.webp",
    "Cjp24 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Ducati_Panigale_V4_R_(2).jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "bmw m 1000 rr": [
    "/catalog-photos/bmw-m-1000-rr.webp",
    "802xr · CC BY 4.0 · 2027 model pictured · resized",
    "https://commons.wikimedia.org/wiki/File:BMW_M_1000_RR_2027.jpg",
    "https://creativecommons.org/licenses/by/4.0"
  ],
  "kawasaki ninja h2r": [
    "/catalog-photos/kawasaki-ninja-h2r.webp",
    "Dennis Bratland · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Kawasaki_Ninja_H2R_front.JPG",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "yamaha yzf-r1m": [
    "/catalog-photos/yamaha-yzf-r1m.webp",
    "PekePON · CC BY-SA 4.0 · 2015 model pictured · resized",
    "https://commons.wikimedia.org/wiki/File:YAMAHA_YZF-R1M_at_the_Tokyo_Motor_Show_2015.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "honda cbr1000rr-r fireblade sp": [
    "/catalog-photos/honda-cbr1000rr-r-fireblade-sp.webp",
    "802xr · CC BY 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Honda_CBR1000RR-R_Fireblade_SP.jpg",
    "https://creativecommons.org/licenses/by/4.0"
  ],
  "mv agusta brutale 1000 rr": [
    "/catalog-photos/mv-agusta-brutale-1000-rr.webp",
    "Mr.choppers · CC BY-SA 4.0 · Nürburgring edition pictured · resized",
    "https://commons.wikimedia.org/wiki/File:2022_MV_Agusta_Brutale_1000_RR_N%C3%BCrburgring,_front_right.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "ducati panigale v4 tricolore": [
    "/catalog-photos/ducati-panigale-v4-tricolore.webp",
    "Alexandre Prevot from Nancy, France · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Ducati_Panigale_V4_Tricolore_(55031345327).jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "xiaomi 15 ultra": [
    "/catalog-photos/xiaomi-15-ultra.webp",
    "Andreas Fuchs/Weber Shandwick · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Xiaomi_15_Ultra.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "sony xperia 1 vi": [
    "/catalog-photos/sony-xperia-1-vi.webp",
    "Tc117-1 · CC BY-SA 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Xperia1VI-01.jpg",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "vivo x200 pro": [
    "/catalog-photos/vivo-x200-pro.webp",
    "X-SHLIED · CC BY 4.0 · resized",
    "https://commons.wikimedia.org/wiki/File:Vivo_X200_Pro_blue.png",
    "https://creativecommons.org/licenses/by/4.0"
  ]
};
// Explicit model identity only. Do not match neighboring trims or substitute generic photographs.
const withheldVehiclePhotos = new Set([
  'aprilia rsv4 factory 1100', 'ducati streetfighter v4 sp2', 'indian challenger elite',
  'triumph rocket 3 storm r', 'ducati panigale v4 tricolore italia',
]);
function photoKey(row: CatalogRecord): string {
  const brand = text(row.brand);
  const model = text(row.model_name);
  return (model.toLowerCase().startsWith(brand.toLowerCase()+' ') ? model : brand+' '+model)
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}
// Explicitly identified different model years, generations and editions remain
// in the provenance history but are not substitutable product photographs.
const withheldMismatchedPhotos = new Set([
  'bentley continental gt speed','bmw m 1000 rr','yamaha yzf-r1m',
  'mv agusta brutale 1000 rr','apple macbook pro 16 (m4 family)',
]);
export function applyVerifiedPhoto(row: CatalogRecord, kind: CatalogKind): CatalogRecord {
  const key = photoKey(row);
  if(withheldMismatchedPhotos.has(key)) {
    return {...row,thumbnail_url:undefined,thumbnail_attribution:undefined,thumbnail_source:undefined,
      thumbnail_license:undefined,image_url:undefined,image_attribution:undefined,gallery:[],gallery_attributions:[],colors:[]};
  }
  const photo = verifiedPhotos[key];
  if (photo) {
    const [thumbnail_url,thumbnail_attribution,thumbnail_source,thumbnail_license] = photo;
    // A verified single photograph is not a 360-degree sequence or a confirmed color option.
    return {...row,thumbnail_url,thumbnail_attribution,thumbnail_source,thumbnail_license,
      image_url:thumbnail_url,image_attribution:thumbnail_attribution,gallery:[],gallery_attributions:[],colors:[]};
  }
  if (kind !== 'gadget' && withheldVehiclePhotos.has(key)) {
    return {...row,thumbnail_url:undefined,thumbnail_attribution:undefined,thumbnail_source:undefined,
      thumbnail_license:undefined,image_url:undefined,image_attribution:undefined,gallery:[],gallery_attributions:[],colors:[]};
  }
  return row;
}
function licensed(row: CatalogRecord): boolean {
  return /^https:\/\//.test(text(row.thumbnail_url)) && /(?:CC BY|CC0|public domain|creativecommons\.org)/i.test(text(row.thumbnail_attribution));
}
export function normalizeRecord(row: CatalogRecord, kind: CatalogKind): CatalogRecord {
  const model = modelName(row, kind);
  const generated = model !== text(row.model_name);
  if (!generated) return applyVerifiedPhoto(row,kind);
  // The retired bulk seeder invented editions, incremented prices and synthetic finishes.
  // Retain the original ID for navigation; expose only a model reference and credited photo.
  const result: CatalogRecord = {
    id: row.id, slug: row.slug, _id: row._id, _updatedAt: row._updatedAt, _type: row._type ?? kind, brand: row.brand,
    model_name: model, category: row.category, tier: row.tier,
    reference_only: true, manufacturer_url: manufacturerUrl({...row, model_name:model}),
    thumbnail_url: licensed(row) ? row.thumbnail_url : undefined,
    thumbnail_attribution: licensed(row) ? row.thumbnail_attribution : undefined,
  };
  const photo = photoOverrides[model] ?? photoOverrides[text(row.brand)+' '+model];
  if(photo && !result.thumbnail_url) {
    [result.thumbnail_url, result.thumbnail_attribution, result.thumbnail_source, result.thumbnail_license] = photo;
  }
  return applyVerifiedPhoto(result,kind);
}
export function curateCatalog(rows: CatalogRecord[], kind: CatalogKind, prepare: (row:CatalogRecord,kind:CatalogKind)=>CatalogRecord=normalizeRecord): CatalogRecord[] {
  const best = new Map<string, { row: CatalogRecord; rank: number }>();
  for (const raw of rows) {
    const name = modelName(raw,kind);
    if (!raw.id || !text(raw.brand) || !name || /\b(dummy|placeholder|test|unknown|sample)\b/i.test(name)) continue;
    if (raw._type && raw._type !== kind) continue;
    if (kind === 'gadget' && !deviceKind(raw)) continue;
    const key = [kind,text(raw.brand),name].join('|').toLowerCase().replace(/[^a-z0-9|]/g,'');
    const prepared=prepare(raw,kind);
    const rank = (Number(prepared.official_photo_count??0)>0?100:0) + (licensed(raw) ? 10 : 0) + (/Base Spec$/i.test(text(raw.model_name)) ? 3 : 0) + (name === text(raw.model_name) ? 20 : 0);
    const existing = best.get(key);
    if (!existing || rank > existing.rank) best.set(key,{row:prepared,rank});
  }
  return [...best.values()].map(({row})=>row).sort((a,b)=>(text(a.brand)+' '+text(a.model_name)).localeCompare(text(b.brand)+' '+text(b.model_name)));
}
