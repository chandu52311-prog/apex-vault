'use client';

import { useState, useEffect } from 'react';
import { COUNTRIES, COUNTRY_INDEX, Metro, CATEGORIES, TABLES, CategoryKey, Table, isCategoryKey } from './regions';

export { CATEGORIES, TABLES, isCategoryKey, COUNTRIES };
export type { CategoryKey, Table };

export function useRegion() {
  const [countryId, setCountryId] = useState<string>('US');
  const [metroId, setMetroId] = useState<string>('us-nyc');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCountry = localStorage.getItem('apex_selected_country');
        const savedMetro = localStorage.getItem('apex_selected_metro');
        if (savedCountry && COUNTRY_INDEX[savedCountry]) {
          setCountryId(savedCountry);
          const country = COUNTRY_INDEX[savedCountry];
          setMetroId(
            savedMetro && country.metros.some((metro) => metro.id === savedMetro)
              ? savedMetro
              : country.metros[0]?.id || ''
          );
        }
      } catch {
        // Storage is optional; the default region remains usable.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const selectCountry = (cId: string) => {
    const found = COUNTRY_INDEX[cId];
    if (found) {
      setCountryId(cId);
      const defaultMetro = found.metros[0]?.id || '';
      setMetroId(defaultMetro);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('apex_selected_country', cId);
          localStorage.setItem('apex_selected_metro', defaultMetro);
        } catch {
          // The current selection still applies for this session.
        }
      }
    }
  };

  const selectMetro = (mId: string) => {
    if (!country.metros.some((availableMetro) => availableMetro.id === mId)) return;
    setMetroId(mId);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('apex_selected_metro', mId);
      } catch {
        // The current selection still applies for this session.
      }
    }
  };

  const country = COUNTRY_INDEX[countryId] || COUNTRIES[0];
  const metro = country.metros.find((m: Metro) => m.id === metroId) || country.metros[0] || {
    id: 'us-nyc',
    name: 'New York, NY',
    taxRate: 0.088,
  };

  return { country, metro, selectCountry, selectMetro, COUNTRIES };
}
