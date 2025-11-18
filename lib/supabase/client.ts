import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// Client-side Supabase client (for browser)
export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  
  return createSupabaseClient(supabaseUrl, supabaseAnonKey);
};

// For backwards compatibility - lazy getter
let _supabase: ReturnType<typeof createClient> | null = null;
export const getSupabase = () => {
  if (!_supabase) {
    _supabase = createClient();
  }
  return _supabase;
};

// Alias for common usage
export const supabase = {
  get auth() {
    return getSupabase().auth;
  },
  get from() {
    return getSupabase().from.bind(getSupabase());
  }
};

// Server-side client with service role for admin operations
export const getServiceSupabase = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing Supabase credentials');
  }
  
  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};
