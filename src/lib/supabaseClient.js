import { createClient } from '@supabase/supabase-js';
import { ADMIN_EMAIL, SUPABASE_ANON_KEY, SUPABASE_URL, isUserAdmin } from './supabaseConfig.js';

export { ADMIN_EMAIL, SUPABASE_ANON_KEY, SUPABASE_URL, isUserAdmin };

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
