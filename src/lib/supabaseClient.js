import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Tests actual connectivity to Supabase before reporting live backend status.
 * Never claims connected unless a real query succeeds.
 */
export async function testSupabaseConnection() {
  if (!supabase) {
    return {
      connected: false,
      mode: 'demo',
      reason: 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.',
    };
  }
  try {
    const { error } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true });
    if (error) {
      return {
        connected: false,
        mode: 'demo',
        reason: error.message || 'Supabase query failed.',
      };
    }
    return {
      connected: true,
      mode: 'supabase',
      reason: 'Supabase products-table read check succeeded; marketplace operations are not connected.',
    };
  } catch (err) {
    return {
      connected: false,
      mode: 'demo',
      reason: err?.message || 'Network error while testing Supabase.',
    };
  }
}

/**
 * Uploads a product image to Supabase Storage ('product-images' bucket)
 * when connected, or returns a validated local Data URL in Demo Mode.
 */
export async function uploadProductImage(file) {
  if (!file) return { url: null, error: 'No file provided.' };

  if (supabase) {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user) {
      return {
        url: null,
        error: authError?.message || 'Sign in is required before uploading to Supabase Storage.',
      };
    }
    const extensionByType = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const ext = extensionByType[file.type];
    if (!ext) return { url: null, error: 'Unsupported image type.' };
    const path = `${authData.user.id}/listings/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('product-images')
      .upload(path, file, { upsert: false });

    if (error) {
      return { url: null, error: error.message || 'Supabase Storage upload failed.' };
    }
    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    return { url: data.publicUrl, error: null };
  }

  // Demo Mode local file reader fallback
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ url: String(reader.result), error: null });
    reader.onerror = () => resolve({ url: null, error: 'Failed to read image file.' });
    reader.readAsDataURL(file);
  });
}

export const storageAdapter = {
  read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  writeMany(entries) {
    const previousValues = {};
    try {
      for (const key of Object.keys(entries)) {
        previousValues[key] = window.localStorage.getItem(key);
      }
      for (const [key, value] of Object.entries(entries)) {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
      return true;
    } catch {
      for (const [key, value] of Object.entries(previousValues)) {
        try {
          if (value === null) window.localStorage.removeItem(key);
          else window.localStorage.setItem(key, value);
        } catch {
          // Keep trying to restore remaining keys after a storage failure.
        }
      }
      return false;
    }
  },
};
