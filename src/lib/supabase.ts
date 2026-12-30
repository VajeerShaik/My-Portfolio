import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ""
).trim();

const looksValidUrl =
  supabaseUrl.startsWith("https://") &&
  !supabaseUrl.includes("your-project-id");

const lowerKey = supabaseAnonKey.toLowerCase();
const isSecretKey = lowerKey.startsWith("sb_secret_");
const isPlaceholderKey =
  lowerKey.includes("your-public-anon-key") ||
  lowerKey.includes("your_actual_key") ||
  lowerKey.includes("paste_your");
const looksValidKey =
  supabaseAnonKey.length > 20 && !isSecretKey && !isPlaceholderKey;

export const supabaseConfigError: string | null = !supabaseUrl
  ? "Missing VITE_SUPABASE_URL in root .env file."
  : !looksValidUrl
    ? "VITE_SUPABASE_URL must be your real https://<project>.supabase.co URL."
    : !supabaseAnonKey
      ? "Missing VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) in root .env file."
      : isSecretKey
        ? "Do NOT use a secret/service_role key in .env! Use your public Publishable/anon key instead."
        : isPlaceholderKey
          ? "Root .env still has a placeholder key. Replace PASTE_YOUR_REAL_KEY_HERE with your real Supabase Publishable/anon key and restart npm run dev."
          : !looksValidKey
            ? "The Supabase key in root .env looks too short or invalid."
            : null;

export const isSupabaseConfigured = Boolean(looksValidUrl && looksValidKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
