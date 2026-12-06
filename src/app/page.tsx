'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

// Modular Data Architecture & Helpers
import { REGION_REGISTRY, RegionConfig } from '@/data/regions';
import { calculateMonthlyEMI } from '@/data/finance';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { SearchBox } from '@/components/Navbar';

// Google AdSense Compliance Global Footer
import Footer from '@/components/Footer';

const INVALID_CATALOG_WORDS = [
  'test', 'dummy', 'sample', 'random', 'placeholder', 'unknown',
  'placeholder item',
];

function normalizeCatalogText(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

type CatalogTab = 'cars' | 'bikes' | 'gadgets' | 'phones' | 'laptops';

function classifyGadget(item: Record<string, unknown>): 'phones' | 'laptops' | null {
  const text = normalizeCatalogText([
    item.category,
    item.product_type,
    item.device_type,
    item.model_name,
    item.brand,
    JSON.stringify(item.specs ?? ''),
  ].join(' '));
  if (/\b(phone|smartphone|mobile|handset|iphone|android)\b/.test(text)) return 'phones';
  if (/\b(laptop|notebook|workstation|macbook|thinkpad|ultrabook)\b/.test(text)) return 'laptops';
  return null;
}

function isValidCatalogEntry(item: Record<string, unknown>, table: CatalogTab): boolean {
  const brand = normalizeCatalogText(item.brand);
  const model = normalizeCatalogText(item.model_name);
  const category = normalizeCatalogText(item.category);
  const combined = `${brand} ${model} ${category}`;

  if (
    item.id === null ||
    item.id === undefined ||
    !brand ||
    !model ||
    INVALID_CATALOG_WORDS.some((word) => new RegExp(`\\b${word}\\b`).test(combined))
  ) return false;

  if (table === 'gadgets' || table === 'phones' || table === 'laptops') {
    const type = classifyGadget(item);
    return type !== null && (table === 'gadgets' || table === type);
  }

  const deviceType = classifyGadget(item);
  if (deviceType) return false;
  const vehicleType = normalizeCatalogText(`${item.vehicle_type ?? ''} ${item.product_type ?? ''}`);
  return table === 'cars'
    ? !/\b(bike|motorcycle|scooter)\b/.test(vehicleType)
    : /\b(bike|motorcycle|scooter)\b/.test(vehicleType);
}

function cleanCatalogItems(items: Record<string, unknown>[], table: CatalogTab): Record<string, unknown>[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (!isValidCatalogEntry(item, table)) return false;
    const identity = `${normalizeCatalogText(item.brand)}|${normalizeCatalogText(item.model_name)}|${normalizeCatalogText(item.year)}|${normalizeCatalogText(item.tier)}`;
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
}

export default function HomePage() {
  // Default values ni US & New York ga set chesthunnam
  const [selectedRegion, setSelectedRegion] = useState('IN');
  const [selectedCity, setSelectedCity] = useState('Anantapur');
  const locationSelectionMade = useRef(false);
  
  // Updated to support 4 tabs including spare-parts
  const [activeTab, setActiveTab] = useState<'cars' | 'bikes' | 'gadgets' | 'phones' | 'laptops' | 'spare-parts'>('cars');
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  // 1. Auto-Detect User's Location (User unna exact country detect chesthundi)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function detectUserLocation() {
      try {
        const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();

        const userCountry = data.country_code;
        const userCity = data.city;

        // User country code registry lo unte daaniki switch chesthundi
        if (!cancelled && !locationSelectionMade.current && userCountry && REGION_REGISTRY[userCountry]) {
          setSelectedRegion(userCountry);

          const availableCities = REGION_REGISTRY[userCountry].cities || [];
          const matchedCity = userCountry === 'IN'
            ? availableCities.find((c) => c.toLowerCase() === 'anantapur')
            : availableCities.find(
                (c) => c.toLowerCase() === (userCity || '').toLowerCase()
              );

          setSelectedCity(matchedCity || availableCities[0] || 'New York, NY');
        }
      } catch {
        // Location detection is optional; the default region remains selected.
      }
    }

    detectUserLocation();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  // Safe fallback kooda US ke link chesthunnam
  const region: RegionConfig = REGION_REGISTRY[selectedRegion] || REGION_REGISTRY['US'] || {
    name: 'United States',
    currency: 'USD',
    rate: 0.012,
    symbol: '$',
    vatRate: 0.07,
    regFee: 0.03,
    dialCode: '+1',
    cities: ['New York, NY'],
  };

  // Fixed Catalog Fetching based on activeTab (Prevents Data Mixing)
  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;
    const fetchTab = activeTab;

    async function fetchCatalog() {
      setItems([]);

      setCatalogError('');

      if (fetchTab === 'spare-parts') {
        setLoading(false);
        return;
      }

      if (!supabase) {
        setItems([]);
        setCatalogError(supabaseConfigError);
        setLoading(false);
        return;
      }

      setLoading(true);
      const table = fetchTab === 'cars' || fetchTab === 'bikes' ? fetchTab : 'gadgets';
      try {
        const { data, error } = await supabase
          .from(table)
          .select('*')
          .abortSignal(controller.signal);

        if (isCancelled || controller.signal.aborted) return;

        if (error) throw error;
        const validItems = cleanCatalogItems((data ?? []) as Record<string, unknown>[], fetchTab);
        setItems(validItems);
      } catch (error) {
        if (!isCancelled && !controller.signal.aborted) {
          setItems([]);
          setCatalogError(error instanceof Error ? error.message : 'The catalog could not be loaded.');
        }
      } finally {
        if (!isCancelled && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchCatalog();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [activeTab]);

  return (
    <main className="min-h-screen bg-black text-neutral-100 flex flex-col justify-between select-none">
      <div>
        {/* GLOBAL HEADER WITH DYNAMIC REGION/CITY SELECTOR */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-black/80 backdrop-blur-md px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded bg-amber-400 flex items-center justify-center font-black text-black">A</div>
            <div>
              <h1 className="text-sm font-black tracking-widest uppercase">APEXVAULT</h1>
              <p className="text-[9px] text-neutral-500 uppercase tracking-widest">Global Verified Registry</p>
            </div>
          </div>

          <SearchBox className="order-3 w-full md:order-none md:w-80" />

          {/* Global Currency & City Selector */}
          <div className="flex items-center gap-2">
            <select
              value={selectedRegion}
              onChange={(e) => {
                locationSelectionMade.current = true;
                const code = e.target.value;
                setSelectedRegion(code);
                const nextCities = REGION_REGISTRY[code]?.cities;
                if (nextCities && nextCities.length > 0) {
                  setSelectedCity(code === 'IN' && nextCities.includes('Anantapur') ? 'Anantapur' : nextCities[0]);
                }
              }}
              className="rounded border border-white/15 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-200 outline-none focus:border-amber-400"
            >
              {Object.entries(REGION_REGISTRY).map(([code, r]) => (
                <option key={code} value={code}>
                  {r.name} ({r.currency})
                </option>
              ))}
            </select>

            <select
              value={selectedCity}
              onChange={(e) => {
                locationSelectionMade.current = true;
                setSelectedCity(e.target.value);
              }}
              className="rounded border border-white/15 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-200 outline-none focus:border-amber-400"
            >
              {(region.cities || []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* CATEGORY TABS (4 Options including Spare Parts & Assembly Lab) */}
        <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-wrap gap-3">
          {(
            [
              { key: 'cars', label: 'Supercars' },
              { key: 'bikes', label: 'Superbikes' },
              { key: 'gadgets', label: 'Flagships & Tech' },
              { key: 'phones', label: 'Phones' },
              { key: 'laptops', label: 'Laptops' },
              { key: 'spare-parts', label: '⚙️ Spare Parts & Assembly Lab' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setItems([]);
                setCatalogError('');
                setLoading(tab.key !== 'spare-parts');
                setActiveTab(tab.key);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                activeTab === tab.key
                  ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/20'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* CATALOG GRID OR ASSEMBLY LAB VIEW */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {activeTab === 'spare-parts' ? (
            <div className="rounded-3xl border border-amber-500/40 bg-gradient-to-br from-neutral-950 via-neutral-900 to-amber-950/20 p-8 sm:p-12 shadow-2xl">
              <span className="rounded bg-amber-500/20 px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-amber-400 border border-amber-500/30">
                Interactive Garage Mode
              </span>
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white mt-3">
                Virtual Assembly &amp; Spare Parts Studio
              </h2>
              <p className="text-sm text-neutral-400 mt-2 max-w-2xl">
                Explore vehicle-compatible components from the live parts catalog, add them to the interactive wireframe build, and track installation progress.
              </p>
              
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/assembly/porsche-911-gt3-rs"
                  prefetch={false}
                  className="rounded-xl bg-amber-400 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-amber-400/20 transition hover:bg-amber-300 active:scale-[0.98]"
                >
                  Launch 911 GT3 RS Assembly Lab &rarr;
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-black uppercase text-white tracking-wide">
                  {activeTab === 'cars'
                    ? 'Verified Supercars'
                    : activeTab === 'bikes'
                      ? 'Verified Superbikes'
                      : activeTab === 'phones'
                        ? 'Verified Phones'
                        : activeTab === 'laptops'
                          ? 'Verified Laptops'
                          : 'Flagships & Tech'}
                </h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Showing verified on-road pricing for <span className="text-amber-400 font-bold">{selectedCity} ({region.name})</span> in {region.currency}
                </p>
              </div>

              {loading ? (
                <div className="h-64 flex items-center justify-center text-amber-400 text-xs tracking-widest uppercase">
                  Loading Catalog...
                </div>
              ) : catalogError ? (
                <div role="alert" className="rounded-2xl border border-red-500/20 bg-neutral-950 px-6 py-16 text-center">
                  <p className="text-sm font-bold uppercase tracking-widest text-neutral-300">Catalog unavailable</p>
                  <p className="mt-2 text-xs text-neutral-500">{catalogError}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.length === 0 ? (
                    <div className="col-span-full rounded-2xl border border-white/10 bg-neutral-950 px-6 py-16 text-center">
                      <p className="text-sm font-bold uppercase tracking-widest text-neutral-300">
                        No verified catalog entries
                      </p>
                      <p className="mt-2 text-xs text-neutral-500">
                        This category is withheld until genuine database records and verified images are available.
                      </p>
                    </div>
                  ) : items.map((item) => {
                    // Extract INR base price & apply dynamic regional rate
                    const basePrice = Number(item.current_price_inr ?? item.ex_showroom_inr ?? item.price ?? 0);
                    const baseInr = Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
                    const convertedBase = baseInr * region.rate;
                    const taxRate = region.cityTaxRates?.[selectedCity] ?? region.vatRate + region.regFee;
                    const tax = convertedBase * taxRate;
                    const total = convertedBase + tax;
                    const emi = calculateMonthlyEMI(total);

                    return (
                      <Link
                        key={String(item.id)}
                        href={`/item/${encodeURIComponent(String(item.id))}?t=${activeTab === 'phones' || activeTab === 'laptops' ? 'gadgets' : activeTab}${activeTab === 'phones' || activeTab === 'laptops' ? `&device=${activeTab}` : ''}`}
                        className="group rounded-2xl border border-white/10 bg-neutral-950 p-4 transition duration-300 hover:border-amber-400/50 hover:shadow-[0_0_20px_rgba(251,191,36,0.15)] block"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-neutral-900">
                          {typeof item.thumbnail_url === 'string' && item.thumbnail_url.trim() ? (
                            <img
                              src={item.thumbnail_url}
                              alt={String(item.model_name ?? '')}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-widest text-neutral-600">
                              Image pending verification
                            </div>
                          )}
                          <div className="absolute top-2.5 right-2.5 rounded bg-amber-400/90 px-2 py-0.5 text-[9px] font-bold uppercase text-black">
                            {selectedCity}
                          </div>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                            {String(item.brand ?? '')}
                          </span>
                          <span className="text-[10px] text-neutral-500 uppercase tracking-wider">
                            {String(item.tier || item.category || '')}
                          </span>
                        </div>

                        <h3 className="mt-1 text-lg font-black uppercase text-white group-hover:text-amber-400 transition">
                          {String(item.model_name ?? '')}
                        </h3>

                        <div className="mt-3 border-t border-white/5 pt-3 flex items-end justify-between">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider text-neutral-500">
                              Est. Total in {selectedCity}
                            </span>
                            <p className="text-xl font-black text-amber-400">
                              {region.symbol}
                              {total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </p>
                          </div>

                          {/* Automotive Quick EMI Badge */}
                          {(activeTab === 'cars' || activeTab === 'bikes') && (
                            <div className="text-right">
                              <span className="text-[9px] uppercase tracking-wider text-neutral-500">
                                Est. EMI
                              </span>
                              <p className="text-xs font-bold text-neutral-300">
                                {region.symbol}{emi.toLocaleString()}/mo
                              </p>
                            </div>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Google AdSense Compliant Footer */}
      <Footer />
    </main>
  );
}
