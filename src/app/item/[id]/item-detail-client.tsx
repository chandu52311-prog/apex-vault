'use client';

import React, { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

import { REGION_REGISTRY, RegionConfig } from '@/data/regions';
import { calculateMonthlyEMI } from '@/data/finance';
import { SECURITY_PACKAGES } from '@/data/securityPackages';
import { supabase } from '@/lib/supabase';
import { getSanityItemByIdentifier } from '@/sanity/lib/catalog';
import { isSanityConfigured } from '@/sanity/lib/client';

import Footer from '@/components/Footer';

interface ColorOption {
  name: string;
  hex: string;
  image?: string;
  attribution?: string;
  gallery?: string[];
  cities?: string[];
}

interface ProductItem {
  id: string;
  table: 'cars' | 'bikes' | 'gadgets' | 'spare-parts';
  brand: string;
  model_name: string;
  year?: number;
  tier?: string;
  body_type?: string;
  fuel_type?: string;
  category?: string;
  device_type?: string;
  product_type?: string;
  engine_displacement?: string;
  max_power?: string;
  torque?: string;
  transmission?: string;
  manufacturing_year?: number;
  variant?: string;
  availability?: string;
  registration_status?: string;
  verified_registration?: string;
  zero_to_hundred_kmh?: number;
  top_speed_kmh?: number | string;
  base_price_usd?: number;
  price_usd?: number;
  current_price_usd?: number;
  ex_showroom_inr?: number;
  current_price_inr?: number;
  price?: number;
  retail_price?: number;
  price_inr?: number;
  thumbnail_url: string;
  thumbnail_attribution?: string;
  thumbnail_source?: string;
  thumbnail_license?: string;
  image_attribution?: string;
  gallery?: string[];
  gallery_attributions?: string[];
  colors?: ColorOption[];
  specs?: Record<string, unknown>;
  amazon_affiliate_url?: string;
  flipkart_affiliate_url?: string;
  ebay_url?: string;
  cj_url?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function isValidPartnerUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function getNumericOptions(specs: Record<string, unknown> | undefined, key: string, fallback: number[]): number[] {
  const options = specs?.[key];
  return Array.isArray(options)
    ? options.filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
    : fallback;
}

function getSpecText(value: unknown, fallback: string): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : fallback;
}

function classifyGadget(product: ProductItem): 'phones' | 'laptops' | null {
  const text = `${product.category ?? ''} ${product.device_type ?? ''} ${product.product_type ?? ''} ${product.model_name}`
    .toLowerCase();
  if (/\b(phone|smartphone|mobile|handset|iphone|android)\b/.test(text)) return 'phones';
  if (/\b(laptop|notebook|workstation|macbook|thinkpad|ultrabook)\b/.test(text)) return 'laptops';
  return null;
}

function parseColorOptions(colors: unknown): ColorOption[] {
  let parsed: unknown = colors;

  if (typeof colors === 'string') {
    try {
      parsed = JSON.parse(colors);
      if (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
    } catch {
      parsed = [];
    }
  }

  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter((color): color is Record<string, unknown> =>
      typeof color === 'object' && color !== null
    )
    .map((color) => {
      const imageCandidate =
        typeof color.image === 'string' && color.image.trim()
          ? color.image.trim()
          : typeof color.image_url === 'string' && color.image_url.trim()
            ? color.image_url.trim()
            : '';
      return {
        name: typeof color.name === 'string' && color.name.trim()
          ? color.name.trim()
          : 'Official Finish',
        hex: typeof color.hex === 'string' && color.hex.trim()
          ? color.hex.trim()
          : '#fbbf24',
        image: imageCandidate || undefined,
        attribution: optionalString(color.image_attribution),
        gallery: Array.isArray(color.gallery)
          ? color.gallery.filter((url): url is string => typeof url === 'string' && url.trim().length > 0).map((url) => url.trim())
          : Array.isArray(color.images)
            ? color.images.filter((url): url is string => typeof url === 'string' && url.trim().length > 0).map((url) => url.trim())
            : [],
        cities: Array.isArray(color.cities)
          ? color.cities.filter((city): city is string => typeof city === 'string')
          : undefined,
      };
    });
}

function parseImageList(value: unknown): string[] {
  let parsed = value;
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value);
    } catch {
      return value.trim() ? [value.trim()] : [];
    }
  }
  if (typeof parsed === 'string') return parsed.trim() ? [parsed.trim()] : [];
  return Array.isArray(parsed)
    ? parsed.filter((url): url is string => typeof url === 'string' && url.trim().length > 0).map((url) => url.trim())
    : [];
}

const ANGLE_LABELS = [
  'Front 3/4 Dynamic',
  'Rear Aero & Diffuser',
  'Side Profile Stance',
  'Driver Cockpit & Steering',
  'Cabin & Bucket Seats',
  'Instrument Cluster & Details',
];

function ItemDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const id = typeof params?.id === 'string' ? params.id : '';
  const rawTable = searchParams.get('t');
  const tableParam = rawTable === 'cars' || rawTable === 'bikes' || rawTable === 'gadgets'
    ? rawTable
    : rawTable === 'sparePart' ? 'spare-parts' : null;
  const rawDevice = searchParams.get('device');
  const deviceParam = rawDevice === 'phones' || rawDevice === 'laptops' ? rawDevice : null;

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedRegion, setSelectedRegion] = useState<string>('IN');
  const [selectedCity, setSelectedCity] = useState<string>('Anantapur');
  const regionSelectionMade = useRef(false);

  const [activeImage, setActiveImage] = useState<string>('');
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [selectedColorHex, setSelectedColorHex] = useState<string>('');

  const [selectedRam, setSelectedRam] = useState<number>(16);
  const [selectedSsd, setSelectedSsd] = useState<number>(512);

  const [selectedSecurityPkg, setSelectedSecurityPkg] = useState<string>(
    SECURITY_PACKAGES && SECURITY_PACKAGES.length > 0 ? SECURITY_PACKAGES[0].id : ''
  );

  const [showModal, setShowModal] = useState(false);
  const [activeWorkflow, setActiveWorkflow] = useState<'booking' | 'test-drive' | 'insurance' | 'security' | null>(null);
  const [leadForm, setLeadForm] = useState({ name: '', countryCode: '+91', phone: '' });
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadError, setLeadError] = useState('');
  const [partnerNotice, setPartnerNotice] = useState('');

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenIndex, setFullscreenIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function detectUserLocation() {
      try {
        const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
        if (!res.ok) return;
        if (!res.ok) return;
        const data = await res.json();
        const userCountry = data.country_code;
        const userCity = data.city;

        if (!cancelled && !regionSelectionMade.current && userCountry && REGION_REGISTRY[userCountry]) {
          setSelectedRegion(userCountry);
          setLeadForm((prev) => ({ ...prev, countryCode: REGION_REGISTRY[userCountry].dialCode }));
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

  const region: RegionConfig = REGION_REGISTRY[selectedRegion] ?? REGION_REGISTRY.US;

  useEffect(() => {
    let isCancelled = false;
    const controller = new AbortController();

    async function loadItem() {
      if (!id || (!tableParam && !isSanityConfigured)) {
        setErrorMsg('Specification not found in Apex Vault Registry.');
        setLoading(false);
        return;
      }

      if (!isSanityConfigured) {
        setErrorMsg('Apex Vault catalog configuration is unavailable. Check the Sanity public project configuration.');
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setErrorMsg('');
      setProduct(null);
      setActiveImage('');
      setActiveLabel('');
      setSelectedColorHex('');

      try {
        const sanityType = tableParam === 'cars' ? 'car' : tableParam === 'bikes' ? 'bike' : tableParam === 'gadgets' ? 'gadget' : tableParam === 'spare-parts' ? 'sparePart' : undefined;
        const data = await getSanityItemByIdentifier(id, sanityType);
        if (isCancelled) return;
        if (!data) {
          setErrorMsg('Specification not found in Apex Vault Registry.');
          return;
        }

        const documentType = optionalString(data._type);
        const productTable: ProductItem['table'] = documentType === 'sparePart' || tableParam === 'spare-parts'
          ? 'spare-parts'
          : documentType === 'car' || tableParam === 'cars'
            ? 'cars'
            : documentType === 'bike' || tableParam === 'bikes'
              ? 'bikes'
              : 'gadgets';
        const found: ProductItem = {
          id: String(data.id ?? id),
          table: productTable,
          brand: String(data.brand ?? (productTable === 'spare-parts' ? 'OEM Component' : '')),
          model_name: String(data.model_name ?? data.name ?? ''),
          year: optionalNumber(data.year),
          tier: optionalString(data.tier),
          body_type: optionalString(data.body_type),
          fuel_type: optionalString(data.fuel_type),
          category: optionalString(data.category),
          device_type: optionalString(data.device_type),
          product_type: optionalString(data.product_type),
          engine_displacement: optionalString(data.engine_displacement),
          max_power: optionalString(data.max_power),
          torque: optionalString(data.torque),
          transmission: optionalString(data.transmission),
          manufacturing_year: optionalNumber(data.manufacturing_year),
          variant: optionalString(data.variant),
          availability: optionalString(data.availability),
          registration_status: optionalString(data.registration_status),
          verified_registration: optionalString(data.verified_registration),
          zero_to_hundred_kmh: optionalNumber(data.zero_to_hundred_kmh),
          top_speed_kmh: optionalNumber(data.top_speed_kmh) ?? optionalString(data.top_speed_kmh),
          base_price_usd: optionalNumber(data.base_price_usd),
          price_usd: optionalNumber(data.price_usd),
          current_price_usd: optionalNumber(data.current_price_usd),
          ex_showroom_inr: optionalNumber(data.ex_showroom_inr),
          current_price_inr: optionalNumber(data.current_price_inr),
          price: optionalNumber(data.price) ?? optionalNumber(data.price_inr),
          price_inr: optionalNumber(data.price_inr),
          retail_price: optionalNumber(data.retail_price),
          thumbnail_url: (optionalString(data.thumbnail_url) ?? optionalString(data.image_url))?.trim() ?? '',
          thumbnail_attribution: optionalString(data.thumbnail_attribution),
          thumbnail_source: optionalString(data.thumbnail_source),
          thumbnail_license: optionalString(data.thumbnail_license),
          image_attribution: optionalString(data.image_attribution),
          gallery: parseImageList(data.gallery),
          gallery_attributions: parseImageList(data.gallery_attributions),
          colors: parseColorOptions(data.colors),
          specs: isRecord(data.specs) ? data.specs : undefined,
          amazon_affiliate_url: optionalString(data.amazon_affiliate_url),
          flipkart_affiliate_url: optionalString(data.flipkart_affiliate_url),
          ebay_url: optionalString(data.ebay_url),
          cj_url: optionalString(data.cj_url),
        };
        setProduct(found);

        const initialImg =
          found.colors?.[0]?.image ||
          found.thumbnail_url ||
          found.gallery?.[0] ||
          '';
        setActiveImage(initialImg);
        setActiveLabel(found.colors?.[0]?.name || 'Factory Finish');
        setSelectedColorHex(found.colors?.[0]?.hex || '');

        if (found.table === 'gadgets') {
          const availRams = getNumericOptions(found.specs, 'available_rams', [16, 32]);
          const availSsds = getNumericOptions(found.specs, 'available_ssds', [512, 1000]);
          setSelectedRam(availRams[0] || 16);
          setSelectedSsd(availSsds[0] || 512);
        }
      } catch (error) {
        if (!isCancelled && !controller.signal.aborted) {
          setErrorMsg(error instanceof Error ? error.message : 'The catalog item could not be loaded.');
        }
      } finally {
        if (!isCancelled && !controller.signal.aborted) setLoading(false);
      }
    }

    loadItem();
    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [id, tableParam, deviceParam]);

  const availableRams: number[] = useMemo(() => {
    return getNumericOptions(product?.specs, 'available_rams', [16, 32, 64]);
  }, [product]);

  const availableSsds: number[] = useMemo(() => {
    return getNumericOptions(product?.specs, 'available_ssds', [512, 1000, 2000]);
  }, [product]);

  const safeGallery = useMemo(() => {
    if (!product) return [];
    const list: string[] = [];

    const selectedColor = product.colors?.find((color) => color.hex === selectedColorHex);
    if (selectedColor) {
      if (selectedColor.image) list.push(selectedColor.image);
      selectedColor.gallery?.forEach((url) => {
        if (url && !list.includes(url)) list.push(url);
      });
    } else {
      if (product.thumbnail_url) list.push(product.thumbnail_url);
      product.gallery?.forEach((url) => {
        if (url && !list.includes(url)) list.push(url);
      });
    }

    return Array.from(new Set(list)).slice(0, 8);
  }, [product, selectedColorHex]);

  const isAutomotive = product?.table === 'cars' || product?.table === 'bikes';
  const gadgetKind = product?.table === 'gadgets'
    ? deviceParam ?? classifyGadget(product)
    : null;
  const isLaptop = gadgetKind === 'laptops';

  const handleColorSelect = (color: ColorOption) => {
    setSelectedColorHex(color.hex);
    setActiveLabel(color.name);
    const matchingGallery = color.gallery?.filter((url) => url.trim());
    setActiveImage(
      color.image?.trim()
      || matchingGallery?.[0]
      || ''
    );
  };

  const handleThumbnailClick = (imgUrl: string, idx: number) => {
    setActiveImage(imgUrl);
    const matched = product?.colors?.find((c) => c.image === imgUrl);
    if (matched) {
      setActiveLabel(matched.name);
      setSelectedColorHex(matched.hex);
    } else {
      const activeColor = product?.colors?.find((color) => color.hex === selectedColorHex);
      if (activeColor) {
        setActiveLabel(activeColor.name);
      } else {
        setActiveLabel(ANGLE_LABELS[idx] || `Frame ${idx + 1}`);
        setSelectedColorHex('');
      }
    }
  };

  const dynamicPricing = useMemo(() => {
    if (!product) return { base: 0, tax: 0, total: 0, emiMonthly: 0 };

    let baseInr = Number(
      product.current_price_inr ?? 
      product.ex_showroom_inr ?? 
      product.retail_price ?? 
      product.price ?? 
      0
    );
    if (!Number.isFinite(baseInr) || baseInr < 0) baseInr = 0;

    if (product.table === 'gadgets' && isLaptop) {
      if (selectedRam === 32) baseInr += 30000;
      if (selectedRam === 64) baseInr += 70000;
      if (selectedSsd === 1000) baseInr += 20000;
      if (selectedSsd === 2000) baseInr += 50000;
    }

    const convertedBase = baseInr * region.rate;
    const taxRate = region.cityTaxRates?.[selectedCity] ?? region.vatRate + region.regFee;
    const tax = convertedBase * taxRate;
    const total = convertedBase + tax;
    const emiMonthly = calculateMonthlyEMI(total);

    return {
      base: convertedBase,
      tax,
      total,
      emiMonthly,
    };
  }, [product, region, selectedCity, selectedRam, selectedSsd, isLaptop]);

  const stockNotice = useMemo(() => {
    if (!product) return '';
    const currentFinish = product.colors?.find((c) => c.hex === selectedColorHex);
    if (!currentFinish || !currentFinish.cities || currentFinish.cities.length === 0) {
      return `Allocation open for immediate dispatch to ${selectedCity}`;
    }
    if (currentFinish.cities.includes(selectedCity)) {
      return `In Stock: Ready for immediate allocation in ${selectedCity}`;
    }
    const hasAnyInCountry = currentFinish.cities.some((c) => region.cities && region.cities.includes(c));
    if (hasAnyInCountry) {
      return `Transit Required: Dispatches in 2-3 days to ${selectedCity}`;
    }
    return `Regional Import Required for ${region.name}`;
  }, [product, selectedColorHex, selectedCity, region]);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError('');
    if (!leadForm.name.trim() || !leadForm.phone.trim() || !product) {
      setLeadError('Enter your name and contact number to submit this request.');
      return;
    }
    if (!supabase) {
      setLeadError('Lead capture is unavailable because Supabase is not configured.');
      return;
    }
    setLeadSubmitting(true);

    const fullPhone = `${leadForm.countryCode} ${leadForm.phone}`;

    try {
      const { error } = await supabase.from('leads').insert([
        {
          name: leadForm.name.trim(),
          phone: fullPhone,
          city: selectedCity,
          model: `${product?.brand ?? 'Luxury'} ${product?.model_name ?? 'Model'}`,
          item_id: product?.id ?? '',
          item_table: product?.table ?? 'cars',
          color: activeLabel,
          workflow_type: activeWorkflow,
          security_package: activeWorkflow === 'security' ? selectedSecurityPkg : null,
        },
      ]);
      if (error) throw error;
      setLeadSubmitted(true);
    } catch (error) {
      setLeadError(error instanceof Error ? error.message : 'Your request could not be submitted. Please try again.');
    } finally {
      setLeadSubmitting(false);
    }
  };

  const openFullscreen = () => {
    if (!isAutomotive) return;
    const currentIdx = safeGallery.indexOf(activeImage);
    setFullscreenIndex(currentIdx >= 0 ? currentIdx : 0);
    setIsFullscreen(true);
  };

  const closeFullscreen = () => setIsFullscreen(false);

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFullscreenIndex((prev) => (prev === 0 ? safeGallery.length - 1 : prev - 1));
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFullscreenIndex((prev) => (prev === safeGallery.length - 1 ? 0 : prev + 1));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-amber-500">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
          <p className="text-xs font-semibold tracking-widest uppercase">Loading Registry Blueprint...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4 text-center text-white">
        <h2 className="text-xl font-bold tracking-wider uppercase text-neutral-400">Registry Error</h2>
        <p className="mt-2 text-sm text-neutral-500">{errorMsg || 'Item unavailable'}</p>
        <button
          onClick={() => router.push('/')}
          className="mt-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-amber-400 transition hover:bg-amber-500 hover:text-black"
        >
          Return to Vault
        </button>
      </div>
    );
  }

  return (
    <main 
      className="min-h-screen bg-black text-neutral-100 selection:bg-amber-500 selection:text-black"
      onContextMenu={(e) => e.preventDefault()}
    >
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-neutral-400 transition hover:text-amber-400 animate-pulse"
          >
            &larr; Back to Vault
          </Link>

          <div className="flex items-center gap-2">
            <select
              value={selectedRegion}
              onChange={(e) => {
                const newReg = e.target.value;
                regionSelectionMade.current = true;
                setSelectedRegion(newReg);
                const nextRegObj = REGION_REGISTRY[newReg];
                setLeadForm((prev) => ({ ...prev, countryCode: nextRegObj?.dialCode || '+1' }));
                setSelectedCity(
                  newReg === 'IN' && nextRegObj?.cities.includes('Anantapur')
                    ? 'Anantapur'
                    : nextRegObj?.cities?.[0] || ''
                );
              }}
              className="rounded-md border border-white/15 bg-neutral-900 px-2.5 py-1 text-xs font-medium text-neutral-200 outline-none focus:border-amber-400"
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
                regionSelectionMade.current = true;
                setSelectedCity(e.target.value);
              }}
              className="rounded-md border border-white/15 bg-neutral-900 px-2.5 py-1 text-xs font-medium text-neutral-200 outline-none focus:border-amber-400"
            >
              {(region.cities || []).map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase text-amber-400">
                  {product.brand}
                </span>
                <span className="text-[10px] font-semibold tracking-widest uppercase text-neutral-500">
                  {product.tier || product.category || product.table}
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-white sm:text-4xl">
                {product.model_name}
              </h1>
            </div>

            <div 
              onClick={openFullscreen}
              className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 shadow-2xl ${isAutomotive ? 'cursor-zoom-in hover:brightness-110' : ''}`}
            >
              {activeImage ? (
                <img
                  key={activeImage}
                  src={activeImage}
                  alt={
                    product.colors?.find((color) => color.image === activeImage)?.attribution ||
                    (product.thumbnail_url === activeImage ? product.thumbnail_attribution : undefined) ||
                    product.gallery_attributions?.[product.gallery?.indexOf(activeImage) ?? -1] ||
                    `${product.brand} ${product.model_name}`
                  }
                  className="h-full w-full object-cover object-center transition-all duration-500 ease-out select-none"
                  draggable="false"
                  onError={(event) => {
                    const image = event.currentTarget;
                    const fallback = product.thumbnail_url;
                    const selectedColor = product.colors?.find((color) => color.hex === selectedColorHex);
                    const isColorAsset = selectedColor?.image === activeImage || selectedColor?.gallery?.includes(activeImage);
                    if (!isColorAsset && !image.dataset.fallback && fallback && image.getAttribute('src') !== fallback) {
                      image.dataset.fallback = 'true';
                      image.src = fallback;
                    } else {
                      image.style.display = 'none';
                    }
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs tracking-widest text-neutral-600 uppercase">
                  Asset In Verification
                </div>
              )}

              {isAutomotive && (
                <div className="absolute top-4 right-4 rounded-lg bg-black/65 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-amber-400 backdrop-blur-md">
                  🔍 Tap Screen For Full view
                </div>
              )}

              <div className="absolute bottom-4 left-4 rounded-lg border border-white/10 bg-black/70 px-3 py-1.5 backdrop-blur-md">
                <p className="text-xs font-medium tracking-wide text-amber-400 select-none">
                  {activeLabel}
                </p>
              </div>
            </div>

            {activeImage === product.thumbnail_url && product.thumbnail_attribution && <p className="text-xs text-neutral-400">
              Photo: {product.thumbnail_attribution}{' '}
              {isValidPartnerUrl(product.thumbnail_source) && <a className="underline" href={product.thumbnail_source} target="_blank" rel="noopener noreferrer">Source</a>}{' '}
              {isValidPartnerUrl(product.thumbnail_license) && <a className="underline" href={product.thumbnail_license} target="_blank" rel="noopener noreferrer">License</a>}
            </p>}

            {product.colors && product.colors.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/5 bg-neutral-900/50 p-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 select-none">
                    Official Bespoke Finishes
                  </span>
                  <p className="text-sm font-semibold text-white select-none">{activeLabel}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c, i) => {
                    const isSelected = selectedColorHex === c.hex;
                    return (
                      <button
                        key={`${c.name}-${i}`}
                        onClick={() => handleColorSelect(c)}
                        title={c.name}
                        className={`h-7 w-7 rounded-full border-2 transition-all duration-300 ${
                          isSelected
                            ? 'scale-110 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.6)]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: c.hex,
                          backgroundImage: c.image ? `url("${c.image.replace(/"/g, '\\"')}")` : undefined,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {safeGallery.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold tracking-wider uppercase text-neutral-400 select-none">
                    Studio Angles &amp; Verified Views
                  </p>
                  <span className="text-[11px] text-neutral-500 select-none">
                    {safeGallery.length} High-Res Frames
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {safeGallery.map((url, idx) => {
                    const isSelected = activeImage === url;
                    return (
                      <button
                        key={`${product.id}-thumb-${idx}`}
                        onClick={() => handleThumbnailClick(url, idx)}
                        className={`group relative aspect-[16/10] w-full overflow-hidden rounded-lg border bg-neutral-900 transition-all duration-300 ${
                          isSelected
                            ? 'border-amber-400 ring-2 ring-amber-400/30'
                            : 'border-white/10 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={url}
                          alt={product.gallery_attributions?.[idx] || `${product.model_name} frame ${idx + 1}`}
                          className="h-full w-full object-cover select-none"
                          draggable="false"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-neutral-900/40 p-6 backdrop-blur-sm">
              <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
                Technical Registry &amp; Specifications
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {isAutomotive ? (
                  <>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Manufacturer / Year</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.brand} / {product.manufacturing_year || product.year || 'Not verified'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Variant</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.variant || product.tier || 'Not specified'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Power Output</span>
                      <p className="mt-1 text-base font-bold text-white">{product.max_power || 'N/A'}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Torque</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.torque || getSpecText(product.specs?.torque, 'Not verified')}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Top Velocity</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {typeof product.top_speed_kmh === 'number'
                          ? `${product.top_speed_kmh} km/h`
                          : product.top_speed_kmh || 'N/A'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">0-100 km/h</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.zero_to_hundred_kmh ? `${product.zero_to_hundred_kmh}s` : 'N/A'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Displacement</span>
                      <p className="mt-1 text-base font-bold text-white">{product.engine_displacement || 'N/A'}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Transmission</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.transmission || getSpecText(product.specs?.transmission, 'Not verified')}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Fuel Type</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.fuel_type || getSpecText(product.specs?.fuel_type, 'Not verified')}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Availability</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.availability || 'Allocation status not verified'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Registration</span>
                      <p className="mt-1 text-base font-bold text-white">
                        {product.verified_registration || product.registration_status || 'Verification required'}
                      </p>
                    </div>
                  </>
                ) : gadgetKind === 'phones' ? (
                  <>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Processor</span>
                      <p className="mt-1 text-base font-bold text-white">{getSpecText(product.specs?.processor, 'Not specified')}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Display</span>
                      <p className="mt-1 text-base font-bold text-white">{getSpecText(product.specs?.display, 'Not specified')}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Memory</span>
                      <p className="mt-1 text-base font-bold text-white">{getSpecText(product.specs?.memory, 'Not specified')}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Storage</span>
                      <p className="mt-1 text-base font-bold text-white">{getSpecText(product.specs?.storage, 'Not specified')}</p>
                    </div>
                  </>
                ) : isLaptop ? (
                  <>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Architecture</span>
                      <p className="mt-1 text-base font-bold text-white">{getSpecText(product.specs?.processor, product.category || 'Not specified')}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Display Engine</span>
                      <p className="mt-1 text-base font-bold text-white">{getSpecText(product.specs?.display, 'Not specified')}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Selected RAM</span>
                      <p className="mt-1 text-base font-bold text-white">{selectedRam} GB Unified</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Storage</span>
                      <p className="mt-1 text-base font-bold text-white">{selectedSsd >= 1000 ? `${selectedSsd / 1000} TB` : `${selectedSsd} GB`}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Category</span>
                      <p className="mt-1 text-base font-bold text-white">{product.category || 'Not specified'}</p>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/40 p-3.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">Manufacturer</span>
                      <p className="mt-1 text-base font-bold text-white">{product.brand}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-20 space-y-6">
              <div className="rounded-2xl border border-white/10 bg-neutral-900/60 p-6 backdrop-blur-md shadow-2xl">
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 select-none">
                  {isAutomotive ? `Live On-Road Price in ${selectedCity}` : `Direct Retail Price (${region.name})`}
                </span>
                
                <div className="mt-2 flex items-baseline gap-2 select-none">
                  <span className="text-3xl font-black text-amber-400 sm:text-4xl">
                    {region.symbol}
                    {dynamicPricing.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>

                {isAutomotive && (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg border border-white/5 bg-black/40 px-3 py-2 text-xs">
                    <span className="text-neutral-400">Estimated Vault EMI:</span>
                    <span className="font-bold text-amber-400">
                      {region.symbol}{dynamicPricing.emiMonthly.toLocaleString()}/mo
                    </span>
                  </div>
                )}

                <div className="mt-3 flex items-center gap-2 text-xs text-neutral-400 select-none">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  {stockNotice}
                </div>

                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4 text-xs text-neutral-400">
                  <div className="flex justify-between">
                    <span>Ex-Factory / Retail Base:</span>
                    <span className="font-medium text-white">
                      {region.symbol}
                      {dynamicPricing.base.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-4">
                    <span>Estimated Regional Duties &amp; Taxes:</span>
                    <span className="font-medium text-white">
                      {region.symbol}
                      {dynamicPricing.tax.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                </div>

                {isLaptop && (
                  <div className="mt-6 space-y-4 pt-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Memory</span>
                      <div className="mt-2 flex gap-2">
                        {[16, 32, 64].map((ram) => {
                          const isAvailable = availableRams.includes(ram);
                          const isSelected = selectedRam === ram;
                          return (
                            <button
                              key={ram}
                              disabled={!isAvailable}
                              onClick={() => setSelectedRam(ram)}
                              className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition ${
                                !isAvailable
                                  ? 'cursor-not-allowed border-white/5 bg-neutral-900/30 text-neutral-600 line-through opacity-40'
                                  : isSelected
                                  ? 'border-amber-400 bg-amber-400/10 text-amber-400 ring-1 ring-amber-400/30'
                                  : 'border-white/10 text-neutral-400 hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {ram} GB
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Solid State Drive</span>
                      <div className="mt-2 flex gap-2">
                        {[512, 1000, 2000].map((ssd) => {
                          const isAvailable = availableSsds.includes(ssd);
                          const isSelected = selectedSsd === ssd;
                          return (
                            <button
                              key={ssd}
                              disabled={!isAvailable}
                              onClick={() => setSelectedSsd(ssd)}
                              className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition ${
                                !isAvailable
                                  ? 'cursor-not-allowed border-white/5 bg-neutral-900/30 text-neutral-600 line-through opacity-40'
                                  : isSelected
                                  ? 'border-amber-400 bg-amber-400/10 text-amber-400 ring-1 ring-amber-400/30'
                                  : 'border-white/10 text-neutral-400 hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {ssd >= 1000 ? `${ssd / 1000} TB` : `${ssd} GB`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6 space-y-2.5">
                  {isAutomotive ? (
                    <>
                      <button
                        onClick={() => {
                          setActiveWorkflow('booking');
                          setShowModal(true);
                        }}
                        className="w-full rounded-xl bg-amber-400 py-3 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-amber-400/20 transition hover:bg-amber-300 active:scale-[0.98]"
                      >
                        VIP Showroom Booking Allocation
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            setActiveWorkflow('test-drive');
                            setShowModal(true);
                          }}
                          className="rounded-xl border border-white/10 bg-white/5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-neutral-200 transition hover:bg-white/10 active:scale-[0.98]"
                        >
                          Request Test Drive
                        </button>
                        <button
                          onClick={() => {
                            setActiveWorkflow('insurance');
                            setShowModal(true);
                          }}
                          className="rounded-xl border border-amber-500/20 bg-amber-500/5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-amber-400 transition hover:bg-amber-500/15 active:scale-[0.98]"
                        >
                          Opt Luxury Insurance
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          setActiveWorkflow('security');
                          setShowModal(true);
                        }}
                        className="w-full rounded-xl border border-amber-500/30 bg-amber-950/20 py-2.5 text-[10px] font-bold uppercase tracking-widest text-amber-400 transition hover:bg-amber-900/30 active:scale-[0.98]"
                      >
                        VIP Security &amp; Anti-Theft Protection
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const url = isValidPartnerUrl(product.amazon_affiliate_url) ? product.amazon_affiliate_url : '';
                          if (url) {
                            window.open(url, '_blank', 'noopener,noreferrer');
                            setPartnerNotice('');
                          } else {
                            setPartnerNotice('Partner allocation link pending account activation.');
                          }
                        }}
                        className="flex w-full items-center justify-center rounded-xl bg-amber-400 py-3.5 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-amber-400/20 transition hover:bg-amber-300 active:scale-[0.98]"
                      >
                        Buy on Amazon (Official Store Deal) &rarr;
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const url = isValidPartnerUrl(product.flipkart_affiliate_url) ? product.flipkart_affiliate_url : '';
                          if (url) {
                            window.open(url, '_blank', 'noopener,noreferrer');
                            setPartnerNotice('');
                          } else {
                            setPartnerNotice('Partner allocation link pending account activation.');
                          }
                        }}
                        className="flex w-full items-center justify-center rounded-xl border border-white/20 bg-neutral-900 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-neutral-800 active:scale-[0.98]"
                      >
                        Buy on Flipkart (Card Deals) &rarr;
                      </button>
                    </>
                  )}
                </div>

                {partnerNotice && (
                  <p role="status" className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-center text-[10px] text-amber-300">
                    {partnerNotice}
                  </p>
                )}

                <p className="mt-4 text-center text-[9px] text-neutral-500 select-none">
                  Regional partner availability in {selectedCity} is pending activation.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {isFullscreen && isAutomotive && (
        <div 
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 px-4"
          onClick={closeFullscreen}
          onContextMenu={(e) => e.preventDefault()}
        >
          <button 
            className="absolute top-6 right-6 text-2xl font-bold text-neutral-400 hover:text-white"
            onClick={closeFullscreen}
          >
            &times; Close view
          </button>

          <div className="relative max-h-[80vh] max-w-full overflow-hidden select-none" onClick={(e) => e.stopPropagation()}>
            <img 
              src={safeGallery[fullscreenIndex]} 
              alt="Apex Fullscreen View" 
              className="mx-auto max-h-[75vh] object-contain rounded-lg border border-white/5 shadow-2xl pointer-events-none select-none"
              draggable="false"
            />

            <button 
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/55 text-white text-2xl rounded-full hover:bg-black/75 transition border border-white/5"
            >
              &#10094;
            </button>

            <button 
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/55 text-white text-2xl rounded-full hover:bg-black/75 transition border border-white/5"
            >
              &#10095;
            </button>
          </div>

          <div className="mt-5 text-center pointer-events-none">
            <p className="text-xs text-neutral-400 uppercase tracking-widest font-bold">
              {product?.brand} {product?.model_name}
            </p>
            <p className="text-[10px] text-amber-500/90 font-medium uppercase mt-1">
              Visual frame {fullscreenIndex + 1} of {safeGallery.length} • Screenshot protection is active
            </p>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-neutral-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold uppercase tracking-wider text-white">
                {activeWorkflow === 'booking' && 'VIP Showroom Booking'}
                {activeWorkflow === 'test-drive' && 'Test Drive Booking'}
                {activeWorkflow === 'insurance' && 'Premium Insurance Quote'}
                {activeWorkflow === 'security' && 'VIP Security & Anti-Theft Setup'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setLeadSubmitted(false);
                }}
                className="text-neutral-400 hover:text-white"
              >
                &times;
              </button>
            </div>

            {leadSubmitted ? (
              <div className="mt-6 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                  &#10003;
                </div>
                <h4 className="text-sm font-bold text-white">
                  {activeWorkflow === 'booking' && 'VIP Booking Request Confirmed'}
                  {activeWorkflow === 'test-drive' && 'Test Drive Registered'}
                  {activeWorkflow === 'insurance' && 'Quote Initiated'}
                  {activeWorkflow === 'security' && 'Security System Allocation Requested'}
                </h4>
                <p className="text-xs text-neutral-400">
                  Your {activeWorkflow === 'booking' ? 'showroom booking' : activeWorkflow === 'test-drive' ? 'test drive' : activeWorkflow === 'insurance' ? 'insurance quote' : 'security package'} request has been recorded for {selectedCity}. Regional partner coordination is pending account activation.
                </p>

                <button
                  onClick={() => setPartnerNotice('Dealership contact is pending partner activation. Your inquiry has been securely recorded.')}
                  className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Connect via Dealership WhatsApp &rarr;
                </button>
                {partnerNotice && (
                  <p role="status" className="text-center text-[10px] text-amber-300">{partnerNotice}</p>
                )}

                <button
                  onClick={() => setShowModal(false)}
                  className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-neutral-300 hover:bg-white/10"
                >
                  Close Gate &rarr;
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your official full name"
                    value={leadForm.name}
                    onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-white/10 bg-black px-3.5 py-2.5 text-xs text-white placeholder-neutral-600 outline-none focus:border-amber-400"
                  />
                </div>

                {leadError && (
                  <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/5 p-2 text-xs text-red-300">
                    {leadError}
                  </p>
                )}

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Contact Number</label>
                  <div className="mt-1 flex gap-2">
                    <select
                      value={leadForm.countryCode}
                      onChange={(e) => setLeadForm({ ...leadForm, countryCode: e.target.value })}
                      className="rounded-lg border border-white/10 bg-black px-2.5 py-2.5 text-xs font-medium text-amber-400 outline-none focus:border-amber-400"
                    >
                      {Object.entries(REGION_REGISTRY).map(([code, r]) => (
                        <option key={code} value={r.dialCode || '+1'}>
                          {code} ({r.dialCode || '+1'})
                        </option>
                      ))}
                    </select>

                    <input
                      type="tel"
                      required
                      placeholder="Enter mobile number"
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-black px-3.5 py-2.5 text-xs text-white placeholder-neutral-600 outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {activeWorkflow === 'security' && (
                  <div className="space-y-2 pt-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Select Armor Tier</label>
                    <div className="space-y-1.5">
                      {SECURITY_PACKAGES.map((pkg) => (
                        <label 
                          key={pkg.id} 
                          className={`flex items-center justify-between rounded-lg border p-2 text-xs cursor-pointer transition ${
                            selectedSecurityPkg === pkg.id 
                              ? 'border-amber-400 bg-amber-400/10 text-white' 
                              : 'border-white/10 bg-black/30 text-neutral-400'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input 
                              type="radio" 
                              name="sec-pkg"
                              checked={selectedSecurityPkg === pkg.id}
                              onChange={() => setSelectedSecurityPkg(pkg.id)}
                              className="accent-amber-400"
                            />
                            <span>{pkg.title}</span>
                          </div>
                          <span className="text-[10px] font-bold text-amber-400">{pkg.badge}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-white/5 bg-black/40 p-3 text-xs text-neutral-400 space-y-1 select-none">
                  <p>Spec: <span className="text-white font-medium">{product?.brand} {product?.model_name}</span></p>
                  <p>Finish: <span className="text-amber-400 font-medium">{activeLabel}</span></p>
                  <p>Authorized Delivery: <span className="text-white font-medium">{selectedCity} Hub</span></p>
                  {activeWorkflow === 'booking' && (
                    <p className="text-amber-500 font-semibold border-t border-white/5 pt-1 mt-1 text-[10px] tracking-wider uppercase">
                      Any booking fees will be confirmed by an authorized partner before proceeding.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={leadSubmitting}
                  className="w-full rounded-lg bg-amber-400 py-3 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-amber-300 disabled:opacity-50"
                >
                  {leadSubmitting ? 'Routing Secure Order...' : 'Confirm Allocation Gateway'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}

export default function ItemDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-amber-500">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            <p className="text-xs font-semibold tracking-widest uppercase">Loading Registry Blueprint...</p>
          </div>
        </div>
      }
    >
      <ItemDetailContent />
    </Suspense>
  );
}
