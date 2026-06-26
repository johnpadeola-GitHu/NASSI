import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { RFQ, RfqQuote, MipeListing, MipeOffer } from '@/types/database';

// ─── RFQ hooks ─────────────────────────────────────────────────────────────

export interface RFQFilters {
  stateId?:  string;
  status?:   string;
  industry?: string;
  postedBy?: string;
}

export function useRFQs(filters: RFQFilters = {}) {
  return useQuery({
    queryKey: ['rfqs', filters],
    queryFn: async () => {
      let q = supabase
        .from('rfqs')
        .select(`*, rfq_quotes(id, amount, lead_time, status, biz_id,
                   businesses(name, verification, tone, initials, city)),
                 state:states(id,name)`)
        .order('created_at', { ascending: false });

      if (filters.stateId && filters.stateId !== 'all') q = q.eq('state_id', filters.stateId);
      if (filters.status)   q = q.eq('status', filters.status);
      if (filters.industry) q = q.eq('industry', filters.industry);
      if (filters.postedBy) q = q.eq('posted_by', filters.postedBy);

      const { data, error } = await q.limit(50);
      if (error) throw error;
      return data as RFQ[];
    },
    staleTime: 60_000,
  });
}

export function useRFQ(id?: string) {
  return useQuery({
    queryKey: ['rfq', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rfqs')
        .select(`*, rfq_quotes(*, businesses(name, verification, tone, initials, city, rating)),
                 state:states(id,name)`)
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data as RFQ;
    },
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useSubmitQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      rfqId: string; bizId: string; amount: number;
      leadTime: string; notes?: string; validity?: string;
    }) => {
      const { error } = await supabase.from('rfq_quotes').insert({
        rfq_id:      vars.rfqId,
        biz_id:      vars.bizId,
        submitted_by: (await supabase.auth.getUser()).data.user!.id,
        amount:      vars.amount,
        lead_time:   vars.leadTime,
        notes:       vars.notes,
        validity:    vars.validity ?? '30 days',
      });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['rfq', vars.rfqId] });
      qc.invalidateQueries({ queryKey: ['rfqs'] });
    },
  });
}

export function useAwardRFQ() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { rfqId: string; quoteId: string; amount: number }) => {
      const { error } = await supabase.rpc('award_rfq', {
        p_rfq_id:   vars.rfqId,
        p_quote_id: vars.quoteId,
        p_amount:   vars.amount,
      });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['rfq', vars.rfqId] });
      qc.invalidateQueries({ queryKey: ['rfqs'] });
    },
  });
}

export function usePostRFQ() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string; buyerName: string; industry: string; stateId: string;
      scope: string; qty?: string; delivery?: string;
      budgetDisplay?: string; budgetMin?: number; budgetMax?: number;
      deadline: string; requirements?: string[]; requiredDocs?: string[];
      contactName?: string; contactEmail?: string;
    }) => {
      const refCode = 'RFQ-' + Math.floor(Date.now() / 1000 % 10000);
      const { error } = await supabase.from('rfqs').insert({
        ref_code:       refCode,
        posted_by:      (await supabase.auth.getUser()).data.user!.id,
        title:          data.title,
        buyer_name:     data.buyerName,
        buyer_type:     'private',
        industry:       data.industry,
        state_id:       data.stateId,
        scope:          data.scope,
        qty:            data.qty,
        delivery:       data.delivery,
        budget_display: data.budgetDisplay,
        budget_min:     data.budgetMin,
        budget_max:     data.budgetMax,
        deadline:       data.deadline,
        status:         'open',
        requirements:   data.requirements ?? [],
        required_docs:  data.requiredDocs ?? [],
        contact_name:   data.contactName,
        contact_email:  data.contactEmail,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rfqs'] }),
  });
}

// ─── MIPE hooks ────────────────────────────────────────────────────────────

export interface MipeFilters {
  stateId?:  string;
  type?:     'procurement' | 'catalogue';
  industry?: string;
  search?:   string;
}

export function useMipeListings(filters: MipeFilters = {}) {
  return useQuery({
    queryKey: ['mipe', filters],
    queryFn: async () => {
      let q = supabase
        .from('mipe_listings')
        .select(`*, mipe_offers(id, price, lead_time, status, biz_id,
                   businesses(name, verification, tone, initials))`)
        .order('created_at', { ascending: false });

      if (filters.stateId && filters.stateId !== 'all') q = q.eq('state_id', filters.stateId);
      if (filters.type)     q = q.eq('listing_type', filters.type);
      if (filters.industry) q = q.eq('industry', filters.industry);
      if (filters.search)   q = q.ilike('title', `%${filters.search}%`);

      const { data, error } = await q.limit(50);
      if (error) throw error;
      return data as MipeListing[];
    },
    staleTime: 60_000,
  });
}

export function useMipeListing(id?: string) {
  return useQuery({
    queryKey: ['mipe-listing', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mipe_listings')
        .select(`*, mipe_offers(*, businesses(name, verification, tone, initials, city, rating))`)
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data as MipeListing;
    },
    enabled: !!id,
  });
}

export function useSubmitMipeOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      listingId: string; bizId: string; price: number;
      leadTime: string; notes?: string;
    }) => {
      const { error } = await supabase.from('mipe_offers').insert({
        listing_id:   vars.listingId,
        biz_id:       vars.bizId,
        submitted_by: (await supabase.auth.getUser()).data.user!.id,
        price:        vars.price,
        lead_time:    vars.leadTime,
        notes:        vars.notes,
      });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['mipe-listing', vars.listingId] });
      qc.invalidateQueries({ queryKey: ['mipe'] });
    },
  });
}

// ─── Analytics / stats ─────────────────────────────────────────────────────

export function useChapterStats(stateId?: string) {
  return useQuery({
    queryKey: ['chapter-stats', stateId],
    queryFn: async () => {
      const filters: Record<string, string> = {};
      if (stateId && stateId !== 'all') filters['state_id'] = stateId;

      const [bizRes, rfqRes] = await Promise.all([
        supabase.from('businesses').select('id, verification, industry, state_id', { count: 'exact' })
          .match(filters),
        supabase.from('rfqs').select('id, status', { count: 'exact' })
          .match(filters),
      ]);

      const businesses   = bizRes.data ?? [];
      const totalBiz     = bizRes.count ?? 0;
      const verifiedBiz  = businesses.filter(b => b.verification === 'verified').length;
      const industries   = new Set(businesses.map(b => b.industry)).size;
      const totalRfqs    = rfqRes.count ?? 0;

      return { totalBiz, verifiedBiz, industries, totalRfqs };
    },
    staleTime: 2 * 60_000,
  });
}
