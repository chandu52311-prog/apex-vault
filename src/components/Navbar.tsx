'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import {
  CATEGORIES,
  COUNTRIES,
  TABLES,
  isCategoryKey,
  useRegion,
  type CategoryKey,
  type Table,
} from '@/lib/locations';
import { getSanityCatalog, getSanitySpareParts } from '@/sanity/lib/catalog';
import { isSanityConfigured } from '@/sanity/lib/client';

type SearchTable = Table | 'sparePart';

interface Hit {
  id: string;
  table: SearchTable;
  brand: string;
  name: string;
  thumb: string | null;
  device?: 'phones' | 'laptops';
}

const cleanTerm = (s: string) => s.replace(/[,()%*\\"']/g, ' ').replace(/\s+/g, ' ').trim();
const hitHref = (h: Hit) => `/item/${encodeURIComponent(h.id)}?t=${h.table}${h.device ? `&device=${h.device}` : ''}`;
const searchableText = (value: unknown) =>
  JSON.stringify(value ?? '').toLowerCase().replace(/[_-]+/g, ' ');
const normalizeSearchText = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function isWithinOneEdit(left: string, right: string): boolean {
  if (Math.abs(left.length - right.length) > 1) return false;
  let leftIndex = 0;
  let rightIndex = 0;
  let edits = 0;
  while (leftIndex < left.length && rightIndex < right.length) {
    if (left[leftIndex] === right[rightIndex]) {
      leftIndex += 1;
      rightIndex += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (left.length > right.length) leftIndex += 1;
    else if (right.length > left.length) rightIndex += 1;
    else {
      leftIndex += 1;
      rightIndex += 1;
    }
  }
  return edits + Number(leftIndex < left.length || rightIndex < right.length) <= 1;
}

function matchesSearch(row: Record<string, unknown>, term: string): boolean {
  const queryTokens = normalizeSearchText(term).split(' ').filter(Boolean);
  const text = normalizeSearchText(searchableText(row));
  const textTokens = text.split(' ');
  const compactQuery = queryTokens.join('');
  const compactText = text.replace(/\s+/g, '');
  if (compactQuery && compactText.includes(compactQuery)) return true;
  return queryTokens.every((queryToken) =>
    textTokens.some((token) =>
      token.includes(queryToken) ||
      (queryToken.length >= 4 && token.length >= 4 && isWithinOneEdit(queryToken, token)),
    ),
  );
}

const PAGE_SIZE = 500;

export function SearchBox({
  mode = 'filter',
  initial = '',
  onSubmitQuery,
  className = '',
}: {
  mode?: 'filter' | 'jump';
  initial?: string;
  onSubmitQuery?: (q: string) => void;
  className?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const catalogCache = useRef<Partial<Record<SearchTable, Record<string, unknown>[]>>>({});

  useEffect(() => {
    const term = cleanTerm(q);
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      if (term.length < 2) {
        setHits([]);
        setLoading(false);
        setSearchError('');
        return;
      }
      if (!isSanityConfigured && !supabase) {
        setHits([]);
        setSearchError(supabaseConfigError);
        setLoading(false);
        return;
      }

      const client = supabase;
      setLoading(true);
      setSearchError('');
      void (async () => {
      try {
        const groups = await Promise.all(
          (isSanityConfigured ? [...TABLES, 'sparePart' as const] : TABLES).map(async (table) => {
            let rows = catalogCache.current[table];
            if (!rows) {
              let loadedRows: Record<string, unknown>[];
              if (isSanityConfigured) {
                loadedRows = table === 'sparePart'
                  ? await getSanitySpareParts()
                  : await getSanityCatalog(table === 'cars' ? 'car' : table === 'bikes' ? 'bike' : 'gadget');
              } else {
                loadedRows = [];
                let offset = 0;
                while (!controller.signal.aborted) {
                  const { data, error } = await client!
                    .from(table)
                    .select('*')
                    .range(offset, offset + PAGE_SIZE - 1)
                    .abortSignal(controller.signal);
                  if (error) throw error;
                  const page = (data ?? []) as Record<string, unknown>[];
                  loadedRows.push(...page);
                  if (page.length < PAGE_SIZE) break;
                  offset += page.length;
                }
              }
              if (!controller.signal.aborted) catalogCache.current[table] = loadedRows;
              rows = loadedRows;
            }

            const matchingRows = rows
              .filter((row) => row.id !== null && row.id !== undefined)
              .filter((row) => matchesSearch(row, term))
              .sort((a, b) => {
                const score = (row: Record<string, unknown>) => {
                  const brand = normalizeSearchText(String(row.brand ?? ''));
                  const model = normalizeSearchText(String(row.model_name ?? row.name ?? ''));
                  const query = normalizeSearchText(term);
                  const compactQuery = query.replace(/\s+/g, '');
                  const compactModel = `${brand} ${model}`.replace(/\s+/g, '');
                  if (compactModel === compactQuery) return 0;
                  if (compactModel.includes(compactQuery)) return 1;
                  return 3;
                };
                return score(a) - score(b);
              })
              .slice(0, 4);
            return matchingRows.map((r) => {
              const gadgetText = searchableText({
                category: r.category,
                product_type: r.product_type,
                device_type: r.device_type,
                model_name: r.model_name,
                specs: r.specs,
              });
              const device: Hit['device'] = /\b(phone|smartphone|mobile|handset|iphone|android)\b/i.test(gadgetText)
                ? 'phones'
                : /\b(laptop|notebook|workstation|macbook|thinkpad|ultrabook)\b/i.test(gadgetText)
                  ? 'laptops'
                  : undefined;

              return {
                id: String(r.id),
                table,
                brand: String(r.brand ?? (table === 'sparePart' ? 'OEM Parts' : '')),
                name: String(r.model_name ?? r.name ?? ''),
                thumb: typeof r.thumbnail_url === 'string'
                  ? r.thumbnail_url
                  : typeof r.image_url === 'string'
                    ? r.image_url
                    : null,
                ...(table === 'gadgets' && device ? { device } : {}),
              };
            });
          }),
        );
        if (!cancelled) setHits(groups.flat());
      } catch (error) {
        if (!cancelled && !controller.signal.aborted) {
          setHits([]);
          setSearchError(error instanceof Error ? error.message : 'Search could not be completed.');
        }
      } finally {
        if (!cancelled && !controller.signal.aborted) setLoading(false);
      }
      })();
    }, term.length < 2 ? 0 : 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const go = (h: Hit) => {
    setOpen(false);
    setQ('');
    router.push(hitHref(h));
  };

  const showPanel = open && cleanTerm(q).length >= 2;

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setHits([]);
          setSearchError('');
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          const term = cleanTerm(q);
          if (mode === 'jump' && onSubmitQuery) {
            onSubmitQuery(term);
            setOpen(false);
          } else if (hits[0]) {
            go(hits[0]);
          }
        }}
        placeholder="Quick Search Supercars, Bikes, Gadgets..."
        className="h-10 w-full rounded-xl border border-neutral-800 bg-[#121212] px-4 text-xs text-white placeholder-neutral-500 outline-none transition focus:border-amber-500"
      />
      {showPanel && (
        <ul className="absolute left-0 right-0 top-12 z-50 max-h-96 overflow-auto rounded-xl border border-neutral-800 bg-[#121212] p-1 shadow-2xl">
          {loading && hits.length === 0 ? <li className="px-3 py-3 text-xs text-neutral-400">Searching Vault...</li> : null}
          {!loading && searchError ? <li role="alert" className="px-3 py-3 text-xs text-red-300">{searchError}</li> : null}
          {!loading && !searchError && hits.length === 0 ? <li className="px-3 py-3 text-xs text-neutral-500">No models found.</li> : null}
          {hits.map((h) => (
            <li key={`${h.table}:${h.id}`}>
              <button
                type="button"
                onClick={() => go(h)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-neutral-800"
              >
                <span className="h-9 w-12 shrink-0 overflow-hidden rounded bg-neutral-900">
                  {h.thumb && <img src={h.thumb} alt="" className="h-full w-full object-cover" />}
                </span>
                <div>
                  <span className="block text-xs font-bold text-white">{h.name}</span>
                  <span className="block text-[10px] text-amber-500 uppercase">{h.brand} · {h.table}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function GlobalLocationSelector({ className = '' }: { className?: string }) {
  const { country, metro, selectCountry, selectMetro } = useRegion();
  const tier1List = COUNTRIES.filter((c) => c.isTier1);
  const restList = COUNTRIES.filter((c) => !c.isTier1);

  return (
    <div className={`flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-xl text-xs ${className}`}>
      <select
        value={country.id}
        onChange={(e) => selectCountry(e.target.value)}
        className="bg-transparent text-white font-bold focus:outline-none cursor-pointer pr-1"
      >
        <optgroup label="🌟 TIER-1 LUXURY MARKETS" className="bg-neutral-900 text-amber-400 font-bold">
          {tier1List.map((c) => (
            <option key={c.id} value={c.id} className="bg-neutral-900 text-white font-normal">
              {c.name} ({c.currency})
            </option>
          ))}
        </optgroup>
        <optgroup label="🌍 TIER-2 & REGIONAL MARKETS" className="bg-neutral-900 text-neutral-400 font-bold">
          {restList.map((c) => (
            <option key={c.id} value={c.id} className="bg-neutral-900 text-white font-normal">
              {c.name} ({c.currency})
            </option>
          ))}
        </optgroup>
      </select>

      <span className="text-neutral-700">/</span>

      <select
        value={metro.id}
        onChange={(e) => selectMetro(e.target.value)}
        className="bg-transparent text-amber-400 font-bold focus:outline-none cursor-pointer"
      >
        {country.metros.map((m) => (
          <option key={m.id} value={m.id} className="bg-neutral-900 text-white">
            {m.name}
          </option>
        ))}
      </select>
    </div>
  );
}

// ALIAS TO FIX VERCEL BUILD ERROR
export const CitySelect = GlobalLocationSelector;

function NavbarInner() {
  const router = useRouter();
  const params = useSearchParams();
  const rawCat = params.get('cat');
  const cat: CategoryKey = isCategoryKey(rawCat) ? rawCat : 'supercars';

  return (
    <header className="sticky top-0 z-40 bg-[#080808]/95 backdrop-blur-md border-b border-neutral-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <Link href="/" className="flex items-center space-x-3 cursor-pointer self-start md:self-auto">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-amber-300 rounded-lg flex items-center justify-center font-black text-black text-xl shadow-lg shadow-amber-500/20">
            A
          </div>
          <div>
            <span className="text-xl font-black tracking-wider text-white">
              APEX<span className="text-amber-500">VAULT</span>
            </span>
            <span className="block text-[10px] text-neutral-400 tracking-widest uppercase">
              195-Nation Verified Registry
            </span>
          </div>
        </Link>

        <SearchBox className="w-full md:w-80" />
        <GlobalLocationSelector />
      </div>

      <div className="border-t border-neutral-900 mt-3 pt-2 flex justify-center space-x-2 overflow-x-auto">
        {CATEGORIES.map((c) => {
          const isActive = c.key === cat;
          return (
            <button
              key={c.key}
              onClick={() => router.push(`/?cat=${c.key}`)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={<div className="h-20 bg-[#080808] border-b border-neutral-800" />}>
      <NavbarInner />
    </Suspense>
  );
}
