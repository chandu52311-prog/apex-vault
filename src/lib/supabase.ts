import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

function isValidSupabaseUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export const supabaseConfigError =
  !supabaseUrl || !supabaseAnonKey
    ? 'Supabase is not configured. Add the public URL and anonymous key to the environment.'
    : !isValidSupabaseUrl(supabaseUrl)
      ? 'The configured Supabase URL is invalid.'
      : '';

export const supabase =
  !supabaseConfigError ? createClient(supabaseUrl, supabaseAnonKey) : null;
