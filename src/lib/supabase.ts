import { createClient } from '@supabase/supabase-js';

const SUPA_URL  = import.meta.env.VITE_SUPABASE_URL  as string;
const SUPA_ANON = import.meta.env.VITE_SUPABASE_ANON as string;

if (!SUPA_URL || !SUPA_ANON) {
  console.warn(
    'Supabase env vars missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON to .env.local — running in demo mode.'
  );
}

export const supabase = createClient(
  SUPA_URL  || 'https://placeholder.supabase.co',
  SUPA_ANON || 'placeholder',
  {
    auth: { persistSession: true, autoRefreshToken: true },
  }
);

// --- Typed query helpers ---

export async function getProfile(userId: string) {
  return supabase.from('profiles').select('*').eq('id', userId).single();
}

export async function getBusinesses(opts: {
  stateId?: string;
  zoneId?: string;
  industry?: string;
  verified?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  let q = supabase
    .from('businesses')
    .select('*, state:states(id,name), zone:zones(id,name)', { count: 'exact' });

  if (opts.stateId && opts.stateId !== 'all') q = q.eq('state_id', opts.stateId);
  if (opts.zoneId)   q = q.eq('zone_id', opts.zoneId);
  if (opts.industry) q = q.eq('industry', opts.industry);
  if (opts.verified) q = q.eq('verification', 'verified');
  if (opts.search)   q = q.ilike('name', `%${opts.search}%`);

  q = q
    .order('featured', { ascending: false })
    .order('rating',   { ascending: false })
    .range(opts.offset ?? 0, (opts.offset ?? 0) + (opts.limit ?? 24) - 1);

  return q;
}

export async function getBusiness(id: string) {
  return supabase
    .from('businesses')
    .select('*, state:states(id,name), zone:zones(id,name)')
    .eq('id', id)
    .single();
}

export async function getRFQs(opts: {
  stateId?: string;
  status?: string;
  industry?: string;
  limit?: number;
}) {
  let q = supabase
    .from('rfqs')
    .select(`*, rfq_quotes(id, amount, lead_time, status, biz_id, businesses(name, verification, tone, initials, city)), state:states(id,name)`)
    .order('created_at', { ascending: false });

  if (opts.stateId && opts.stateId !== 'all') q = q.eq('state_id', opts.stateId);
  if (opts.status)   q = q.eq('status', opts.status);
  if (opts.industry) q = q.eq('industry', opts.industry);
  if (opts.limit)    q = q.limit(opts.limit);

  return q;
}

export async function getRFQ(id: string) {
  return supabase
    .from('rfqs')
    .select(`*, rfq_quotes(*, businesses(name, verification, tone, initials, city, rating)), state:states(id,name)`)
    .eq('id', id)
    .single();
}

export async function getMipeListings(opts: {
  stateId?: string;
  type?: string;
  industry?: string;
  search?: string;
  limit?: number;
}) {
  let q = supabase
    .from('mipe_listings')
    .select(`*, mipe_offers(id, price, lead_time, status, biz_id, businesses(name, verification, tone, initials))`)
    .order('created_at', { ascending: false });

  if (opts.stateId && opts.stateId !== 'all') q = q.eq('state_id', opts.stateId);
  if (opts.type)     q = q.eq('listing_type', opts.type);
  if (opts.industry) q = q.eq('industry', opts.industry);
  if (opts.search)   q = q.ilike('title', `%${opts.search}%`);
  if (opts.limit)    q = q.limit(opts.limit);

  return q;
}

export async function getMipeListing(id: string) {
  return supabase
    .from('mipe_listings')
    .select(`*, mipe_offers(*, businesses(name, verification, tone, initials, city, rating))`)
    .eq('id', id)
    .single();
}

export async function getMyMatches(bizId: string) {
  return supabase
    .from('mipe_matches')
    .select(`*, listing:mipe_listings(*)`)
    .eq('biz_id', bizId)
    .eq('dismissed', false)
    .order('score', { ascending: false })
    .limit(20);
}
