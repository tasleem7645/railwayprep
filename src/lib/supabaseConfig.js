export const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || 'https://xzzupkexiztaustarwff.supabase.co';
export const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_ZfuiNOVgwfPbafSTWO5yhg_mxuKZAdU';

export const ADMIN_EMAIL = 'mdtasleem7645@gmail.com';

export const isUserAdmin = (user) => {
  return user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
};
