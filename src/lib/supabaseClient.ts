import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

// It is safe to expose the anon key in the browser; keep service role keys server-side only.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);


