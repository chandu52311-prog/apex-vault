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
export function manufacturerUrl(row: CatalogRecord): string | undefined {
  const model = text(row.model_name).toLowerCase();
  if (model.includes('panigale v4 r')) return 'https://www.ducati.com/in/en/bikes/panigale/panigale-v4-r-2026';
  if (model.includes('iphone 16 pro max')) return 'https://support.apple.com/en-us/121032';
  if (model.includes('macbook pro 16')) return 'https://support.apple.com/en-in/121554';
  if (model.includes('galaxy s25 ultra')) return 'https://www.samsung.com/in/smartphones/galaxy-s25-ultra/';
  if (model.includes('proart p16')) return 'https://www.asus.com/in/laptops/for-creators/proart/';
  return brandSites[text(row.brand).toLowerCase()];
}
const photoOverrides: Record<string, [string,string,string,string]> = {
  'Lamborghini Huracan STO': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Hurac%C3%A1n_STO.jpg/960px-Hurac%C3%A1n_STO.jpg','Mathious Ier · CC0','https://commons.wikimedia.org/wiki/File:Hurac%C3%A1n_STO.jpg','https://creativecommons.org/publicdomain/zero/1.0/'],
  'McLaren 750S Coupe': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/McLaren_750S_2024.jpg/960px-McLaren_750S_2024.jpg','Calreyn88 · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:McLaren_750S_2024.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
  'Apple iPhone 16 Pro Max': ['https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/IPhone_16_Pro_Max_White_256g.jpg/960px-IPhone_16_Pro_Max_White_256g.jpg','茅野ふたば · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:IPhone_16_Pro_Max_White_256g.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
  'Samsung Galaxy S25 Ultra': ['https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Samsung_Galaxy_S25_Ultra.jpg/1280px-Samsung_Galaxy_S25_Ultra.jpg','Jakub CA · CC BY 4.0','https://commons.wikimedia.org/wiki/File:Samsung_Galaxy_S25_Ultra.jpg','https://creativecommons.org/licenses/by/4.0/'],
  'Apple MacBook Pro 16 (M4 family)': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/MacBook_Pro_%2816-inch%2C_M4_Pro%2C_Silver%29.jpg/960px-MacBook_Pro_%2816-inch%2C_M4_Pro%2C_Silver%29.jpg','AzureSaturn · CC0 · M4 Pro pictured','https://commons.wikimedia.org/wiki/File:MacBook_Pro_(16-inch,_M4_Pro,_Silver).jpg','https://creativecommons.org/publicdomain/zero/1.0/'],
  'OnePlus Open': ['https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/OnePlus_Open.jpg/960px-OnePlus_Open.jpg','Miyako Fujimiya · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:OnePlus_Open.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
};
function licensed(row: CatalogRecord): boolean {
  return /^https:\/\//.test(text(row.thumbnail_url)) && /(?:CC BY|CC0|public domain|creativecommons\.org)/i.test(text(row.thumbnail_attribution));
}
export function normalizeRecord(row: CatalogRecord, kind: CatalogKind): CatalogRecord {
  const model = modelName(row, kind);
  const generated = model !== text(row.model_name);
  if (!generated) return row;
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
  return result;
}
export function curateCatalog(rows: CatalogRecord[], kind: CatalogKind): CatalogRecord[] {
  const best = new Map<string, { row: CatalogRecord; rank: number }>();
  for (const raw of rows) {
    const name = modelName(raw,kind);
    if (!raw.id || !text(raw.brand) || !name || /\b(dummy|placeholder|test|unknown|sample)\b/i.test(name)) continue;
    if (raw._type && raw._type !== kind) continue;
    if (kind === 'gadget' && !deviceKind(raw)) continue;
    const key = [kind,text(raw.brand),name].join('|').toLowerCase().replace(/[^a-z0-9|]/g,'');
    const rank = (licensed(raw) ? 10 : 0) + (/Base Spec$/i.test(text(raw.model_name)) ? 3 : 0) + (name === text(raw.model_name) ? 20 : 0);
    const existing = best.get(key);
    if (!existing || rank > existing.rank) best.set(key,{row:normalizeRecord(raw,kind),rank});
  }
  return [...best.values()].map(({row})=>row).sort((a,b)=>(text(a.brand)+' '+text(a.model_name)).localeCompare(text(b.brand)+' '+text(b.model_name)));
}
