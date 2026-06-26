import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { supabase, getBusinesses, getBusiness } from '@/lib/supabase';
import type { Business } from '@/types/database';

export interface BusinessFilters {
  stateId?: string;
  zoneId?:  string;
  industry?: string;
  verified?: boolean;
  search?:  string;
  page?:    number;
  perPage?: number;
}

export function useBusinesses(filters: BusinessFilters = {}) {
  const perPage = filters.perPage ?? 24;
  const offset  = ((filters.page ?? 1) - 1) * perPage;

  return useQuery({
    queryKey: ['businesses', filters],
    queryFn: async () => {
      const { data, error, count } = await getBusinesses({ ...filters, limit: perPage, offset });
      if (error) throw error;
      return { data: data as Business[], total: count ?? 0 };
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2,  // 2 min
  });
}

export function useBusiness(id?: string) {
  return useQuery({
    queryKey: ['business', id],
    queryFn: async () => {
      const { data, error } = await getBusiness(id!);
      if (error) throw error;
      return data as Business;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpsertBusiness() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (biz: Partial<Business> & { owner_id: string }) => {
      const { data, error } = await supabase.from('businesses').upsert(biz).select().single();
      if (error) throw error;
      return data as Business;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['businesses'] }),
  });
}

export function useVerifyBusiness() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ bizId, action, reason }: { bizId: string; action: 'approve' | 'reject'; reason?: string }) => {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-business`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify({ biz_id: bizId, action, reason }),
        }
      );
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['business', vars.bizId] });
      qc.invalidateQueries({ queryKey: ['businesses'] });
    },
  });
}
