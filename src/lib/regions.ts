'use client';

export type Table = 'cars' | 'bikes' | 'gadgets';
export const TABLES: Table[] = ['cars', 'bikes', 'gadgets'];

export type CategoryKey = 'supercars' | 'superbikes' | 'flagships' | 'workstations';

export interface CategoryInfo {
  key: CategoryKey;
  label: string;
  blurb: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { key: 'supercars', label: 'Supercars', blurb: 'Pure performance thoroughbreds and hyper-GTs' },
  { key: 'superbikes', label: 'Superbikes', blurb: 'Track-bred litre-class hypersports and superbikes' },
  { key: 'flagships', label: 'Flagships', blurb: 'Elite smartphones and luxury hardware' },
  { key: 'workstations', label: 'Workstations', blurb: 'Extreme computing laptops and flagship rigs' },
];

export const isCategoryKey = (k: string | null): k is CategoryKey =>
  CATEGORIES.some((c) => c.key === k);

export interface Metro {
  id: string;
  name: string;
  taxRate: number;
}

export interface Country {
  id: string;
  name: string;
  currency: string;
  symbol: string;
  taxLabel: string;
  insuranceRate: number;
  exchangeRateToUSD: number;
  isTier1?: boolean;
  metros: Metro[];
}

// Full Global Countries List with Major Cities & Hubs
const TIER_1_COUNTRIES: Country[] = [
  {
    id: 'US',
    name: 'United States',
    currency: 'USD',
    symbol: '$',
    taxLabel: 'State Sales Tax',
    insuranceRate: 0.03,
    exchangeRateToUSD: 1.0,
    isTier1: true,
    metros: [
      { id: 'us-nyc', name: 'New York, NY', taxRate: 0.088 },
      { id: 'us-lax', name: 'Los Angeles, CA', taxRate: 0.095 },
      { id: 'us-mia', name: 'Miami, FL', taxRate: 0.07 },
      { id: 'us-atx', name: 'Austin, TX', taxRate: 0.0625 },
      { id: 'us-sfo', name: 'San Francisco, CA', taxRate: 0.086 },
      { id: 'us-las', name: 'Las Vegas, NV', taxRate: 0.083 },
      { id: 'us-chi', name: 'Chicago, IL', taxRate: 0.1025 },
      { id: 'us-dal', name: 'Dallas, TX', taxRate: 0.0825 },
      { id: 'us-sea', name: 'Seattle, WA', taxRate: 0.1025 },
      { id: 'us-hou', name: 'Houston, TX', taxRate: 0.0825 },
    ],
  },
  {
    id: 'IN',
    name: 'India',
    currency: 'INR',
    symbol: '₹',
    taxLabel: 'State RTO & Road Cess',
    insuranceRate: 0.035,
    exchangeRateToUSD: 88.0,
    isTier1: true,
    metros: [
      { id: 'in-hyd', name: 'Hyderabad (Telangana)', taxRate: 0.18 },
      { id: 'in-blr', name: 'Bangalore (Karnataka)', taxRate: 0.19 },
      { id: 'in-bom', name: 'Mumbai (Maharashtra)', taxRate: 0.20 },
      { id: 'in-del', name: 'Delhi NCR', taxRate: 0.17 },
      { id: 'in-maa', name: 'Chennai (Tamil Nadu)', taxRate: 0.18 },
      { id: 'in-kol', name: 'Kolkata (West Bengal)', taxRate: 0.18 },
      { id: 'in-ahd', name: 'Ahmedabad (Gujarat)', taxRate: 0.17 },
      { id: 'in-pun', name: 'Pune (Maharashtra)', taxRate: 0.19 },
      { id: 'in-jai', name: 'Jaipur (Rajasthan)', taxRate: 0.18 },
      { id: 'in-lko', name: 'Lucknow (Uttar Pradesh)', taxRate: 0.18 },
      { id: 'in-chd', name: 'Chandigarh', taxRate: 0.17 },
      { id: 'in-cok', name: 'Kochi (Kerala)', taxRate: 0.20 },
      { id: 'in-vizag', name: 'Visakhapatnam (Andhra Pradesh)', taxRate: 0.18 },
      { id: 'in-anp', name: 'Anantapur (Andhra Pradesh)', taxRate: 0.18 },
    ],
  },
  {
    id: 'AE',
    name: 'United Arab Emirates',
    currency: 'AED',
    symbol: 'AED ',
    taxLabel: 'Import VAT & Reg',
    insuranceRate: 0.025,
    exchangeRateToUSD: 3.67,
    isTier1: true,
    metros: [
      { id: 'ae-dxb', name: 'Dubai', taxRate: 0.05 },
      { id: 'ae-auh', name: 'Abu Dhabi', taxRate: 0.05 },
      { id: 'ae-shj', name: 'Sharjah', taxRate: 0.05 },
      { id: 'ae-ajm', name: 'Ajman', taxRate: 0.05 },
      { id: 'ae-rak', name: 'Ras Al Khaimah', taxRate: 0.05 },
    ],
  },
  {
    id: 'GB',
    name: 'United Kingdom',
    currency: 'GBP',
    symbol: '£',
    taxLabel: 'VAT & Road Tax',
    insuranceRate: 0.04,
    exchangeRateToUSD: 0.78,
    isTier1: true,
    metros: [
      { id: 'gb-lon', name: 'London', taxRate: 0.20 },
      { id: 'gb-man', name: 'Manchester', taxRate: 0.20 },
      { id: 'gb-bhm', name: 'Birmingham', taxRate: 0.20 },
      { id: 'gb-edi', name: 'Edinburgh', taxRate: 0.20 },
      { id: 'gb-gla', name: 'Glasgow', taxRate: 0.20 },
    ],
  },
  {
    id: 'MC',
    name: 'Monaco',
    currency: 'EUR',
    symbol: '€',
    taxLabel: 'TVA Luxe',
    insuranceRate: 0.03,
    exchangeRateToUSD: 0.92,
    isTier1: true,
    metros: [{ id: 'mc-mte', name: 'Monte Carlo', taxRate: 0.20 }],
  },
  {
    id: 'DE',
    name: 'Germany',
    currency: 'EUR',
    symbol: '€',
    taxLabel: 'MwSt & KFZ-Steuer',
    insuranceRate: 0.032,
    exchangeRateToUSD: 0.92,
    isTier1: true,
    metros: [
      { id: 'de-muc', name: 'Munich', taxRate: 0.19 },
      { id: 'de-fra', name: 'Frankfurt', taxRate: 0.19 },
      { id: 'de-ber', name: 'Berlin', taxRate: 0.19 },
    ],
  },
];

const GLOBAL_REST_NAMES: [string, string, string, string, number, number][] = [
  ['Afghanistan', 'AF', 'AFN', 'Af', 71.0, 0.10],
  ['Albania', 'AL', 'ALL', 'Lek', 93.0, 0.20],
  ['Algeria', 'DZ', 'DZD', 'DA', 134.0, 0.19],
  ['Andorra', 'AD', 'EUR', '€', 0.92, 0.045],
  ['Argentina', 'AR', 'ARS', '$', 980.0, 0.35],
  ['Australia', 'AU', 'AUD', 'A$', 1.52, 0.33],
  ['Austria', 'AT', 'EUR', '€', 0.92, 0.20],
  ['Bahrain', 'BH', 'BHD', 'BD', 0.38, 0.10],
  ['Bangladesh', 'BD', 'BDT', '৳', 119.0, 0.25],
  ['Brazil', 'BR', 'BRL', 'R$', 5.65, 0.30],
  ['Canada', 'CA', 'CAD', 'CA$', 1.38, 0.15],
  ['China', 'CN', 'CNY', '¥', 7.12, 0.20],
  ['France', 'FR', 'EUR', '€', 0.92, 0.20],
  ['Italy', 'IT', 'EUR', '€', 0.92, 0.22],
  ['Indonesia', 'ID', 'IDR', 'Rp ', 16000.0, 0.11],
  ['Japan', 'JP', 'JPY', '¥', 152.0, 0.10],
  ['Malaysia', 'MY', 'MYR', 'RM ', 4.7, 0.10],
  ['Netherlands', 'NL', 'EUR', '€', 0.92, 0.21],
  ['New Zealand', 'NZ', 'NZD', 'NZ$', 1.65, 0.15],
  ['Qatar', 'QA', 'QAR', 'QAR ', 3.64, 0.05],
  ['Saudi Arabia', 'SA', 'SAR', 'SAR ', 3.75, 0.15],
  ['Singapore', 'SG', 'SGD', 'S$', 1.34, 1.10],
  ['South Africa', 'ZA', 'ZAR', 'R ', 18.0, 0.15],
  ['South Korea', 'KR', 'KRW', '₩', 1380.0, 0.10],
  ['Spain', 'ES', 'EUR', '€', 0.92, 0.21],
  ['Sweden', 'SE', 'SEK', 'SEK ', 10.5, 0.25],
  ['Switzerland', 'CH', 'CHF', 'CHF ', 0.88, 0.12],
  ['Thailand', 'TH', 'THB', '฿', 35.0, 0.07],
  ['Vietnam', 'VN', 'VND', '₫', 25000.0, 0.20],
];

const MAJOR_METROS: Record<string, Metro[]> = {
  AU: [
    { id: 'au-syd', name: 'Sydney', taxRate: 0.10 },
    { id: 'au-mel', name: 'Melbourne', taxRate: 0.10 },
    { id: 'au-bne', name: 'Brisbane', taxRate: 0.10 },
    { id: 'au-per', name: 'Perth', taxRate: 0.10 },
  ],
  BR: [
    { id: 'br-sao', name: 'São Paulo', taxRate: 0.18 },
    { id: 'br-rio', name: 'Rio de Janeiro', taxRate: 0.18 },
    { id: 'br-bsb', name: 'Brasília', taxRate: 0.18 },
    { id: 'br-cur', name: 'Curitiba', taxRate: 0.18 },
  ],
  CA: [
    { id: 'ca-tor', name: 'Toronto', taxRate: 0.13 },
    { id: 'ca-van', name: 'Vancouver', taxRate: 0.12 },
    { id: 'ca-mon', name: 'Montreal', taxRate: 0.15 },
    { id: 'ca-cal', name: 'Calgary', taxRate: 0.05 },
  ],
  FR: [
    { id: 'fr-par', name: 'Paris', taxRate: 0.20 },
    { id: 'fr-lyo', name: 'Lyon', taxRate: 0.20 },
    { id: 'fr-mrs', name: 'Marseille', taxRate: 0.20 },
    { id: 'fr-nce', name: 'Nice', taxRate: 0.20 },
  ],
  ID: [
    { id: 'id-jkt', name: 'Jakarta', taxRate: 0.11 },
    { id: 'id-sby', name: 'Surabaya', taxRate: 0.11 },
    { id: 'id-bdg', name: 'Bandung', taxRate: 0.11 },
    { id: 'id-dps', name: 'Denpasar', taxRate: 0.11 },
  ],
  IT: [
    { id: 'it-mil', name: 'Milan', taxRate: 0.22 },
    { id: 'it-rom', name: 'Rome', taxRate: 0.22 },
    { id: 'it-tor', name: 'Turin', taxRate: 0.22 },
    { id: 'it-bol', name: 'Bologna', taxRate: 0.22 },
  ],
  JP: [
    { id: 'jp-tyo', name: 'Tokyo', taxRate: 0.10 },
    { id: 'jp-osa', name: 'Osaka', taxRate: 0.10 },
    { id: 'jp-yok', name: 'Yokohama', taxRate: 0.10 },
    { id: 'jp-nag', name: 'Nagoya', taxRate: 0.10 },
  ],
  KR: [
    { id: 'kr-sel', name: 'Seoul', taxRate: 0.10 },
    { id: 'kr-bus', name: 'Busan', taxRate: 0.10 },
    { id: 'kr-inc', name: 'Incheon', taxRate: 0.10 },
    { id: 'kr-dae', name: 'Daejeon', taxRate: 0.10 },
  ],
  MY: [
    { id: 'my-kul', name: 'Kuala Lumpur', taxRate: 0.10 },
    { id: 'my-png', name: 'George Town, Penang', taxRate: 0.10 },
    { id: 'my-jhb', name: 'Johor Bahru', taxRate: 0.10 },
  ],
  NL: [
    { id: 'nl-ams', name: 'Amsterdam', taxRate: 0.21 },
    { id: 'nl-rtm', name: 'Rotterdam', taxRate: 0.21 },
    { id: 'nl-hag', name: 'The Hague', taxRate: 0.21 },
  ],
  QA: [
    { id: 'qa-doh', name: 'Doha', taxRate: 0.05 },
    { id: 'qa-lus', name: 'Lusail', taxRate: 0.05 },
    { id: 'qa-ray', name: 'Al Rayyan', taxRate: 0.05 },
    { id: 'qa-wak', name: 'Al Wakrah', taxRate: 0.05 },
  ],
  NZ: [
    { id: 'nz-akl', name: 'Auckland', taxRate: 0.15 },
    { id: 'nz-wlg', name: 'Wellington', taxRate: 0.15 },
    { id: 'nz-chc', name: 'Christchurch', taxRate: 0.15 },
  ],
  SA: [
    { id: 'sa-ruh', name: 'Riyadh', taxRate: 0.15 },
    { id: 'sa-jed', name: 'Jeddah', taxRate: 0.15 },
    { id: 'sa-dmm', name: 'Dammam', taxRate: 0.15 },
  ],
  SG: [
    { id: 'sg-city', name: 'Singapore', taxRate: 0.09 },
  ],
  TH: [
    { id: 'th-bkk', name: 'Bangkok', taxRate: 0.07 },
    { id: 'th-hkt', name: 'Phuket', taxRate: 0.07 },
    { id: 'th-cnx', name: 'Chiang Mai', taxRate: 0.07 },
  ],
  ZA: [
    { id: 'za-jnb', name: 'Johannesburg', taxRate: 0.15 },
    { id: 'za-cpt', name: 'Cape Town', taxRate: 0.15 },
    { id: 'za-dbn', name: 'Durban', taxRate: 0.15 },
  ],
  ES: [
    { id: 'es-mad', name: 'Madrid', taxRate: 0.21 },
    { id: 'es-bcn', name: 'Barcelona', taxRate: 0.21 },
    { id: 'es-val', name: 'Valencia', taxRate: 0.21 },
    { id: 'es-sev', name: 'Seville', taxRate: 0.21 },
  ],
  SE: [
    { id: 'se-sto', name: 'Stockholm', taxRate: 0.25 },
    { id: 'se-got', name: 'Gothenburg', taxRate: 0.25 },
    { id: 'se-mal', name: 'Malmö', taxRate: 0.25 },
  ],
  CH: [
    { id: 'ch-zrh', name: 'Zurich', taxRate: 0.081 },
    { id: 'ch-gva', name: 'Geneva', taxRate: 0.081 },
    { id: 'ch-bas', name: 'Basel', taxRate: 0.081 },
  ],
};

const TIER_1_MARKETS = new Set([
  'AU', 'BR', 'CA', 'CH', 'DE', 'FR', 'GB', 'IN', 'IT', 'JP', 'KR',
  'MC', 'NL', 'SA', 'SG', 'SE', 'US', 'AE', 'ES', 'QA',
]);
const EXISTING_COUNTRY_IDS = new Set(TIER_1_COUNTRIES.map((country) => country.id));

const REST_OF_WORLD: Country[] = GLOBAL_REST_NAMES.map(([name, id, currency, symbol, exRate, tax]) => ({
  id,
  name,
  currency,
  symbol,
  taxLabel: id === 'SG' ? 'GST & Vehicle Duties' : 'VAT, Import & Registration Duties',
  insuranceRate: 0.03,
  exchangeRateToUSD: exRate,
  isTier1: TIER_1_MARKETS.has(id),
  metros: [
    { id: `${id.toLowerCase()}-cap`, name: `${name} Central Hub`, taxRate: tax },
    ...(MAJOR_METROS[id] || []),
  ],
})).filter((country) => !EXISTING_COUNTRY_IDS.has(country.id));

export const COUNTRIES: Country[] = [...TIER_1_COUNTRIES, ...REST_OF_WORLD];

export const COUNTRY_INDEX: Record<string, Country> = Object.fromEntries(
  COUNTRIES.map((c) => [c.id, c])
);
