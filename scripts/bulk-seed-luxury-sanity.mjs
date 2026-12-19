import fs from 'node:fs';
import path from 'node:path';
import nextEnv from '@next/env';
import { createClient } from '@sanity/client';

nextEnv.loadEnvConfig(process.cwd());

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  token: process.env.SANITY_API_TOKEN,
  apiVersion: '2025-02-19',
  useCdn: false,
});

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const makeSvgBuffer = (brand, model, accent, badge) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#09090b"/>
        <stop offset="100%" stop-color="#18181b"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="750" fill="url(#bg)"/>
    <rect x="48" y="48" width="1104" height="654" rx="24" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
    <text x="90" y="130" fill="${accent}" font-family="Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="4">APEX VAULT // ${badge.toUpperCase()}</text>
    <text x="90" y="340" fill="#ffffff" font-family="Arial, sans-serif" font-size="64" font-weight="800">${brand}</text>
    <text x="90" y="420" fill="#d4d4d8" font-family="Arial, sans-serif" font-size="44" font-weight="600">${model}</text>
    <text x="90" y="640" fill="#71717a" font-family="Arial, sans-serif" font-size="22" letter-spacing="2">VERIFIED SPECIFICATION REGISTRY</text>
  </svg>`;
  return Buffer.from(svg, 'utf8');
};

const assetCache = new Map();
async function getOrUploadImage(key, brand, model, accent, badge) {
  if (assetCache.has(key)) return assetCache.get(key);
  const asset = await client.assets.upload('image', makeSvgBuffer(brand, model, accent, badge), {
    filename: `${slugify(key)}.svg`,
    contentType: 'image/svg+xml',
  });
  const ref = { _type: 'image', asset: { _type: 'reference', _ref: asset._id } };
  assetCache.set(key, ref);
  return ref;
}

const carModels = [
  ['Ferrari', 'SF90 Stradale', 'Hypercar', 75000000, 900000, '4.0L Twin-Turbo V8 Hybrid', '986 HP', '800 Nm', '8-Speed F1 DCT', 'Plug-in Hybrid', '340 km/h', '#dc2626'],
  ['Ferrari', '296 GTB', 'Supercar', 54000000, 650000, '3.0L Twin-Turbo V6 Hybrid', '819 HP', '740 Nm', '8-Speed F1 DCT', 'Plug-in Hybrid', '330 km/h', '#ef4444'],
  ['Lamborghini', 'Revuelto', 'Hypercar', 88900000, 1070000, '6.5L Naturally Aspirated V12 Hybrid', '1001 HP', '1062 Nm', '8-Speed LDF DCT', 'Plug-in Hybrid', '350 km/h', '#eab308'],
  ['Lamborghini', 'Huracan STO', 'Supercar', 49900000, 600000, '5.2L Naturally Aspirated V10', '631 HP', '565 Nm', '7-Speed LDF DCT', 'Petrol', '310 km/h', '#22c55e'],
  ['Porsche', '911 GT3 RS', 'Track Supercar', 35100000, 420000, '4.0L Flat-6 NA', '518 HP', '465 Nm', '7-Speed PDK', 'Petrol', '296 km/h', '#f59e0b'],
  ['Porsche', '911 Turbo S', 'Grand Tourer', 33500000, 405000, '3.7L Twin-Turbo Flat-6', '640 HP', '800 Nm', '8-Speed PDK', 'Petrol', '330 km/h', '#a1a1aa'],
  ['McLaren', '750S Coupe', 'Supercar', 59100000, 710000, '4.0L Twin-Turbo V8', '740 HP', '800 Nm', '7-Speed SSG', 'Petrol', '332 km/h', '#f97316'],
  ['Rolls-Royce', 'Spectre', 'Ultra Luxury', 75000000, 900000, 'Dual-Motor Electric', '577 HP', '900 Nm', 'Single-Speed Direct', 'Electric', '250 km/h', '#d4af37'],
  ['Aston Martin', 'Vantage F1 Edition', 'Grand Tourer', 39900000, 480000, '4.0L Twin-Turbo V8', '656 HP', '800 Nm', '8-Speed ZF Auto', 'Petrol', '325 km/h', '#10b981'],
  ['Bentley', 'Continental GT Speed', 'Ultra Luxury', 52000000, 625000, '4.0L V8 Ultra Performance Hybrid', '771 HP', '1000 Nm', '8-Speed DCT', 'Plug-in Hybrid', '335 km/h', '#3b82f6'],
];

const bikeModels = [
  ['Ducati', 'Panigale V4 R', 'Superbike', 6999000, 84000, '998cc Desmosedici Stradale R', '218 HP', '111.3 Nm', '6-Speed DQS', 'Petrol', '318 km/h', '#dc2626'],
  ['Ducati', 'Streetfighter V4 SP2', 'Hyper Naked', 3533000, 42500, '1103cc Desmosedici Stradale', '208 HP', '123 Nm', '6-Speed DQS', 'Petrol', '299 km/h', '#ef4444'],
  ['BMW', 'M 1000 RR', 'Superbike', 4900000, 59000, '999cc ShiftCam Inline-4', '212 HP', '113 Nm', '6-Speed Quickshifter', 'Petrol', '314 km/h', '#2563eb'],
  ['Kawasaki', 'Ninja H2R', 'Track Hyperbike', 7990000, 96000, '998cc Supercharged Inline-4', '310 HP', '165 Nm', '6-Speed Dog-Ring', 'Petrol', '400 km/h', '#16a34a'],
  ['Aprilia', 'RSV4 Factory 1100', 'Superbike', 3126000, 37500, '1099cc 65-deg V4', '217 HP', '125 Nm', '6-Speed AQS', 'Petrol', '305 km/h', '#e11d48'],
  ['MV Agusta', 'Brutale 1000 RR', 'Hyper Naked', 3850000, 46000, '998cc Radial-Valve Inline-4', '208 HP', '116.5 Nm', '6-Speed EAS 3.0', 'Petrol', '300 km/h', '#f59e0b'],
  ['Yamaha', 'YZF-R1M', 'Superbike', 2950000, 35500, '998cc Crossplane CP4', '200 HP', '113.3 Nm', '6-Speed QSS', 'Petrol', '299 km/h', '#3b82f6'],
  ['Honda', 'CBR1000RR-R Fireblade SP', 'Superbike', 2899000, 34800, '1000cc Semi-Cam Inline-4', '215 HP', '113 Nm', '6-Speed Quickshifter', 'Petrol', '299 km/h', '#dc2626'],
  ['Triumph', 'Rocket 3 Storm R', 'Power Cruiser', 2199000, 26500, '2458cc Inline-3', '180 HP', '225 Nm', '6-Speed Helical', 'Petrol', '235 km/h', '#d4af37'],
  ['Indian', 'Challenger Elite', 'Luxury Bagger', 3699000, 44500, '1768cc PowerPlus V-Twin', '122 HP', '178 Nm', '6-Speed Overdrive', 'Petrol', '215 km/h', '#a855f7'],
];

const laptopModels = [
  ['Apple', 'MacBook Pro 16 M4 Max', 'Laptop', 399900, 4799, 'Apple M4 Max (16-Core CPU / 40-Core GPU)', '16.2" Liquid Retina XDR 120Hz', '64GB Unified Memory', '2TB NVMe SSD', '#d4af37'],
  ['Apple', 'MacBook Pro 14 M4 Pro', 'Laptop', 249900, 2999, 'Apple M4 Pro (14-Core CPU / 20-Core GPU)', '14.2" Liquid Retina XDR 120Hz', '48GB Unified Memory', '1TB NVMe SSD', '#a1a1aa'],
  ['ASUS', 'ROG Zephyrus G16 RTX 4090', 'Laptop', 349900, 4199, 'Intel Core Ultra 9 185H + RTX 4090', '16" 2.5K OLED 240Hz', '32GB LPDDR5X', '2TB PCIe 4.0 SSD', '#ef4444'],
  ['Razer', 'Blade 18 Mercury Edition', 'Workstation', 449900, 5399, 'Intel Core i9-14900HX + RTX 4090', '18" UHD+ 200Hz Mini-LED', '64GB DDR5', '4TB NVMe SSD', '#22c55e'],
  ['MSI', 'Titan 18 HX A14V', 'Workstation', 499900, 5999, 'Intel Core i9-14900HX + RTX 4090', '18" 4K Mini-LED 120Hz', '128GB DDR5', '4TB NVMe SSD', '#f59e0b'],
  ['Dell', 'XPS 16 9640 Flagship', 'Laptop', 289900, 3499, 'Intel Core Ultra 9 185H + RTX 4070', '16.3" 4K+ OLED Touch', '64GB LPDDR5X', '2TB NVMe SSD', '#3b82f6'],
  ['Lenovo', 'ThinkPad P1 Gen 7 Workstation', 'Workstation', 329900, 3950, 'Intel Core Ultra 9 185H + RTX 3000 Ada', '16" 4K OLED Touch', '64GB LPDDR5X', '2TB Gen4 SSD', '#dc2626'],
  ['Alienware', 'm18 R2 Extreme', 'Laptop', 379900, 4550, 'Intel Core i9-14900HX + RTX 4090', '18" QHD+ 165Hz', '64GB DDR5', '4TB RAID0 SSD', '#06b6d4'],
  ['HP', 'ZBook Studio 16 G11', 'Workstation', 319900, 3850, 'Intel Core Ultra 9 + NVIDIA RTX 3000 Ada', '16" 4K DreamColor 120Hz', '64GB DDR5', '2TB NVMe SSD', '#8b5cf6'],
  ['ASUS', 'ProArt P16 Studio', 'Workstation', 299900, 3599, 'AMD Ryzen AI 9 HX 370 + RTX 4070', '16" 4K Lumina OLED', '64GB LPDDR5X', '2TB NVMe SSD', '#10b981'],
];

const phoneModels = [
  ['Apple', 'iPhone 16 Pro Max 1TB', 'Smartphone', 184900, 1599, 'Apple A18 Pro (3nm)', '6.9" Super Retina XDR ProMotion 120Hz', '8GB', '1TB NVMe', '#d4af37'],
  ['Samsung', 'Galaxy S25 Ultra 1TB', 'Smartphone', 165999, 1659, 'Snapdragon 8 Elite for Galaxy', '6.9" Dynamic AMOLED 2X 120Hz', '16GB', '1TB UFS 4.0', '#3b82f6'],
  ['Samsung', 'Galaxy Z Fold 6 Special', 'Smartphone', 189999, 1899, 'Snapdragon 8 Gen 3 for Galaxy', '8.0" Foldable LTPO AMOLED 120Hz', '16GB', '1TB UFS 4.0', '#a855f7'],
  ['Google', 'Pixel 9 Pro XL 512GB', 'Smartphone', 139999, 1399, 'Google Tensor G4 + Titan M2', '6.8" Super Actua LTPO OLED 120Hz', '16GB', '512GB UFS', '#10b981'],
  ['ASUS', 'ROG Phone 9 Pro Edition', 'Smartphone', 129999, 1499, 'Snapdragon 8 Elite', '6.78" LTPO AMOLED 185Hz', '24GB LPDDR5X', '1TB UFS 4.0', '#ef4444'],
  ['OnePlus', 'Open Apex Edition', 'Smartphone', 149999, 1699, 'Snapdragon 8 Gen 2', '7.82" 2K Flexi-fluid LTPO3 AMOLED', '16GB LPDDR5X', '1TB UFS 4.0', '#dc2626'],
  ['Xiaomi', '15 Ultra Leica Edition', 'Smartphone', 119999, 1399, 'Snapdragon 8 Elite', '6.73" 2K LTPO AMOLED 120Hz', '16GB LPDDR5X', '1TB UFS 4.0', '#f59e0b'],
  ['Sony', 'Xperia 1 VI Creator', 'Smartphone', 134999, 1399, 'Snapdragon 8 Gen 3', '6.5" FHD+ 120Hz Bravia OLED', '16GB', '512GB + microSD', '#71717a'],
  ['Honor', 'Magic V3 Porsche Design', 'Smartphone', 169999, 1799, 'Snapdragon 8 Gen 3', '7.92" Foldable LTPO OLED 120Hz', '16GB', '1TB', '#eab308'],
  ['Vivo', 'X200 Pro Zeiss Edition', 'Smartphone', 109999, 1199, 'MediaTek Dimensity 9400', '6.78" 8T LTPO AMOLED 120Hz', '16GB LPDDR5X', '512GB UFS 4.0', '#06b6d4'],
];

const partTemplates = [
  ['Akrapovic Evolution Line Titanium Exhaust', 'car', 'Exhaust', 'Direct bolt-on full titanium exhaust system with carbon fiber tailpipes', 890000, 10500, '#f97316'],
  ['Brembo CCM-R Carbon Ceramic Brake Kit', 'car', 'Brakes', '398mm front & 380mm rear carbon-ceramic rotors with 6-piston monoblock calipers', 1450000, 17200, '#dc2626'],
  ['BBS FI-R Forged Monoblock Wheel Set', 'car', 'Wheels', '20/21-inch ultra-lightweight forged aluminum center-lock wheel set', 980000, 11600, '#d4af37'],
  ['Novitec Visible Carbon Aero Package', 'car', 'Aero', 'Wind-tunnel calibrated pre-preg carbon front splitter, side skirts & rear wing', 1650000, 19500, '#10b981'],
  ['Ohlins TTX Pro Coilover Suspension', 'car', 'Other', '4-way adjustable twin-tube motorsport damper system with hydraulic preload', 760000, 9000, '#eab308'],
  ['Akrapovic Racing Line Titanium Exhaust', 'bike', 'Exhaust', 'FIM-spec full titanium header and carbon muffler assembly', 340000, 4100, '#f97316'],
  ['Brembo GP4-MS Billet Nickel Caliper Kit', 'bike', 'Brakes', 'CNC-machined monoblock radial brake calipers with T-Drive rotors', 420000, 5000, '#dc2626'],
  ['Marchesini M7RS Genesi Forged Magnesium Wheels', 'bike', 'Wheels', '17-inch 7-spoke forged magnesium race wheel pair', 390000, 4650, '#d4af37'],
  ['Ilmberger Autoclave Carbon Fairing Kit', 'bike', 'Aero', 'Full matte/gloss autoclave carbon fiber winglets and belly pan', 310000, 3700, '#10b981'],
  ['Ohlins FGR 300 WSBK Gas Front Fork', 'bike', 'Other', 'Pressurized WorldSBK specification 43mm front fork cartridge assembly', 850000, 10200, '#eab308'],
];

const editions = ['Base Spec', 'Carbon Package', 'Track Edition', 'Atelier Bespoke', 'Launch Edition', 'Weissach / Performance', 'Nero Nemesis', 'Rosso Corsa', 'Collector Series', 'Final Edition', 'Studio Spec', 'Touring Spec', 'GT Spec', 'Black Badge', 'SV Bespoke', 'Competition', 'Performante', 'Ultimae', 'Speciale', 'Pista'];

async function commitBatches(docs) {
  for (let i = 0; i < docs.length; i += 50) {
    const chunk = docs.slice(i, i + 50);
    let tx = client.transaction();
    for (const d of chunk) tx = tx.createOrReplace(d);
    await tx.commit();
    console.log(`Committed ${Math.min(i + 50, docs.length)} / ${docs.length}`);
  }
}

async function run() {
  const docs = [];
  const carSlugs = [];
  const bikeSlugs = [];

  // 200 Cars
  for (let i = 0; i < 200; i++) {
    const [brand, baseModel, tier, inr, usd, engine, hp, torque, trans, fuel, speed, color] = carModels[i % carModels.length];
    const edition = editions[Math.floor(i / carModels.length) % editions.length];
    const model = `${baseModel} ${edition}`;
    const slug = slugify(`${brand}-${model}-${i + 1}`);
    carSlugs.push(slug);
    const img = await getOrUploadImage(`car-${brand}-${baseModel}`, brand, model, color, `${tier} // ${brand}`);
    docs.push({
      _id: `car-${slug}`,
      _type: 'car',
      brand,
      model_name: model,
      tier,
      year: 2025 + (i % 2),
      base_price_inr: inr + (i % 20) * 850000,
      base_price_usd: usd + (i % 20) * 10000,
      thumbnail: img,
      gallery: [img],
      colors: [{ _key: `c-${i}`, name: edition, hex: color, image: img }],
      specs: { engine, horsepower: hp, torque, transmission: trans, fuel, top_speed: speed },
    });
  }

  // 200 Bikes
  for (let i = 0; i < 200; i++) {
    const [brand, baseModel, category, inr, usd, engine, hp, torque, trans, fuel, speed, color] = bikeModels[i % bikeModels.length];
    const edition = editions[Math.floor(i / bikeModels.length) % editions.length];
    const model = `${baseModel} ${edition}`;
    const slug = slugify(`${brand}-${model}-${i + 1}`);
    bikeSlugs.push(slug);
    const img = await getOrUploadImage(`bike-${brand}-${baseModel}`, brand, model, color, `${category} // ${brand}`);
    docs.push({
      _id: `bike-${slug}`,
      _type: 'bike',
      brand,
      model_name: model,
      category,
      year: 2025 + (i % 2),
      price_inr: inr + (i % 20) * 95000,
      price_usd: usd + (i % 20) * 1150,
      thumbnail: img,
      gallery: [img],
      colors: [{ _key: `b-${i}`, name: edition, hex: color, image: img }],
      specs: { engine, horsepower: hp, torque, transmission: trans, fuel, top_speed: speed },
    });
  }

  // 100 Laptops
  for (let i = 0; i < 100; i++) {
    const [brand, baseModel, category, inr, usd, processor, display, memory, storage, color] = laptopModels[i % laptopModels.length];
    const configTag = ['64GB/2TB', '128GB/4TB', 'Studio Pro', 'Creator Max', 'Enterprise', 'Founder Spec', 'V2', 'OLED Edition', 'Pro X', 'Ultimate'][Math.floor(i / laptopModels.length) % 10];
    const model = `${baseModel} (${configTag})`;
    const slug = slugify(`${brand}-${model}-${i + 1}`);
    const img = await getOrUploadImage(`laptop-${brand}-${baseModel}`, brand, model, color, `${category} // ${brand}`);
    docs.push({
      _id: `gadget-${slug}`,
      _type: 'gadget',
      brand,
      model_name: model,
      category,
      current_price_inr: inr + (i % 10) * 18000,
      current_price_usd: usd + (i % 10) * 220,
      thumbnail: img,
      gallery: [img],
      colors: [{ _key: `l-${i}`, name: configTag, hex: color, image: img }],
      specs: { processor, display, memory, storage },
    });
  }

  // 100 Phones
  for (let i = 0; i < 100; i++) {
    const [brand, baseModel, category, inr, usd, processor, display, memory, storage, color] = phoneModels[i % phoneModels.length];
    const finish = ['Titanium Gold', 'Obsidian Black', 'Natural Titanium', 'Emerald Ceramic', 'Cobalt Blue', 'Desert Titanium', 'Silver Shadow', 'Carbon Edition', 'Collector Box', 'Global Unlocked'][Math.floor(i / phoneModels.length) % 10];
    const model = `${baseModel} - ${finish}`;
    const slug = slugify(`${brand}-${model}-${i + 1}`);
    const img = await getOrUploadImage(`phone-${brand}-${baseModel}`, brand, model, color, `${category} // ${brand}`);
    docs.push({
      _id: `gadget-${slug}`,
      _type: 'gadget',
      brand,
      model_name: model,
      category,
      current_price_inr: inr + (i % 10) * 6500,
      current_price_usd: usd + (i % 10) * 80,
      thumbnail: img,
      gallery: [img],
      colors: [{ _key: `p-${i}`, name: finish, hex: color, image: img }],
      specs: { processor, display, memory, storage },
    });
  }

  // 500 Spare Parts
  for (let i = 0; i < 500; i++) {
    const [baseName, system, category, desc, inr, usd, color] = partTemplates[i % partTemplates.length];
    const targetSlug = system === 'car' ? carSlugs[i % carSlugs.length] : bikeSlugs[i % bikeSlugs.length];
    const name = `${baseName} #${String(i + 1).padStart(3, '0')}`;
    const slug = slugify(name);
    const img = await getOrUploadImage(`part-${system}-${category}`, category.toUpperCase(), name, color, `OEM PERFORMANCE // ${system.toUpperCase()}`);
    docs.push({
      _id: `part-${slug}`,
      _type: 'sparePart',
      name,
      vehicle_system: system,
      category,
      compatible_model_slug: targetSlug,
      description: desc,
      fitment: `Precision OEM fitment for ${targetSlug}`,
      price_inr: inr + (i % 25) * 15000,
      price_usd: usd + (i % 25) * 180,
      image: img,
    });
  }

  console.log(`Prepared ${docs.length} luxury items. Committing to Sanity...`);
  await commitBatches(docs);
  console.log('DONE: All 1,100 luxury items committed to Sanity!');
}

// Deliberately disabled: this historical script fabricated editions, prices and parts.
console.error('Retired synthetic demo seed. Use genuine source records instead.');
process.exit(1);
