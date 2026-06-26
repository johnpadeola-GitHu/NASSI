import { useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useBusinesses, type BusinessFilters } from '@/hooks/useBusinesses';
import { BusinessCard } from '@/components/directory/BusinessCard';
import { Button, Empty, PageHeader, Spinner, StatusBadge } from '@/components/ui';
import { INDUSTRIES, STATES, getStateName } from '@/lib/rbac';
import { cn } from '@/lib/utils';
import type { Business } from '@/types/database';

const PER_PAGE = 12;

export default function DirectoryPage() {
  const { user, tenant } = useAuth();
  const [params, setParams] = useSearchParams();
  const [view,   setView]   = useState<'grid' | 'list'>('grid');
  const [saved,  setSaved]  = useState<Set<string>>(
    () => new Set(JSON.parse(localStorage.getItem('nassi_saved') ?? '[]'))
  );
  const [filterOpen, setFilterOpen] = useState(false);

  // Derive filters from URL params
  const filters: BusinessFilters = {
    stateId:  tenant.stateId !== 'all' ? tenant.stateId : (params.get('state') ?? undefined),
    zoneId:   tenant.zoneId ?? (params.get('zone') ?? undefined),
    industry: params.get('industry') ?? undefined,
    verified: params.get('verified') === '1',
    search:   params.get('q') ?? undefined,
    page:     parseInt(params.get('page') ?? '1'),
    perPage:  PER_PAGE,
  };

  const { data, isLoading, isFetching, isError } = useBusinesses(filters);
  const businesses = data?.data ?? [];
  const total      = data?.total ?? 0;
  const totalPages = Math.ceil(total / PER_PAGE);

  function set(key: string, value: string | null) {
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete('page');
      return next;
    });
  }

  function toggleSave(id: string) {
    setSaved(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      localStorage.setItem('nassi_saved', JSON.stringify([...next]));
      return next;
    });
  }

  const q        = params.get('q') ?? '';
  const industry = params.get('industry') ?? '';
  const verified = params.get('verified') === '1';
  const page     = parseInt(params.get('page') ?? '1');

  // Filter sidebar component
  const FilterSidebar = (
    <aside className={cn(
      'w-[236px] flex-none',
      filterOpen
        ? 'fixed inset-y-0 left-0 z-50 w-[280px] bg-white shadow-lg overflow-y-auto p-5 lg:static lg:shadow-none lg:bg-transparent lg:p-0'
        : 'hidden lg:block',
    )}>
      {/* Mobile header */}
      <div className="flex items-center justify-between mb-4 lg:hidden">
        <h3 className="font-bold text-[16px]">Filters</h3>
        <button onClick={() => setFilterOpen(false)}><X size={20} /></button>
      </div>

      <div className="card p-4 space-y-5">
        {/* Verified */}
        <div>
          <h4 className="text-[12px] font-bold tracking-[.04em] uppercase text-ink-700 mb-2.5">Verification</h4>
          <label className="flex items-center gap-2 text-[13.5px] text-ink-700 cursor-pointer">
            <input type="checkbox" className="accent-green-700 w-[15px] h-[15px]"
              checked={verified} onChange={e => set('verified', e.target.checked ? '1' : null)} />
            Verified only
          </label>
        </div>

        {/* State (national scope only) */}
        {tenant.stateId === 'all' && (
          <div className="border-t border-line-2 pt-4">
            <h4 className="text-[12px] font-bold tracking-[.04em] uppercase text-ink-700 mb-2.5">State chapter</h4>
            {STATES.map(s => (
              <label key={s.id} className="flex items-center gap-2 text-[13.5px] text-ink-700 cursor-pointer py-1">
                <input type="checkbox" className="accent-green-700 w-[15px] h-[15px]"
                  checked={params.get('state') === s.id}
                  onChange={e => set('state', e.target.checked ? s.id : null)} />
                <span className="flex-1">{s.name.replace(' State', '')}</span>
              </label>
            ))}
          </div>
        )}

        {/* Industry */}
        <div className="border-t border-line-2 pt-4">
          <h4 className="text-[12px] font-bold tracking-[.04em] uppercase text-ink-700 mb-2.5">Industry</h4>
          <div className="max-h-[220px] overflow-y-auto space-y-0.5">
            {INDUSTRIES.map(ind => (
              <label key={ind} className="flex items-center gap-2 text-[13.5px] text-ink-700 cursor-pointer py-1">
                <input type="checkbox" className="accent-green-700 w-[15px] h-[15px]"
                  checked={industry === ind}
                  onChange={e => set('industry', e.target.checked ? ind : null)} />
                {ind}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Active filters */}
      {(industry || verified || params.get('state')) && (
        <button onClick={() => setParams({})}
          className="mt-3 text-[13px] font-semibold text-green-700 hover:underline flex items-center gap-1">
          <X size={13} /> Clear all filters
        </button>
      )}
    </aside>
  );

  return (
    <>
      <PageHeader
        title="Member Directory"
        subtitle={`Discover verified Made-in-Nigeria businesses — ${tenant.stateId === 'all' ? 'National (all states)' : getStateName(tenant.stateId)}.`}
        actions={
          <Button variant="ghost" size="sm" onClick={() => setFilterOpen(true)} className="lg:hidden">
            <SlidersHorizontal size={15} /> Filters
          </Button>
        }
      />

      {/* Mobile filter overlay bg */}
      {filterOpen && (
        <div className="fixed inset-0 bg-ink-900/30 z-40 lg:hidden" onClick={() => setFilterOpen(false)} />
      )}

      <div className="flex gap-6 items-start">
        {FilterSidebar}

        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center gap-3 mb-5 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
              <input
                className="w-full border border-line rounded-[10px] pl-9 pr-3 py-2 text-[14px] bg-white focus:outline-none focus:border-green-600"
                placeholder="Search by business name, product or owner…"
                defaultValue={q}
                onChange={e => set('q', e.target.value || null)}
              />
            </div>
            <select
              className="border border-line rounded-[9px] px-3 py-2 text-[13px] font-medium bg-white text-ink-700"
              value={params.get('sort') ?? 'relevance'}
              onChange={e => set('sort', e.target.value)}
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="rating">Top rated</option>
              <option value="name">Name A–Z</option>
              <option value="newest">Newest</option>
            </select>
            {/* View toggle */}
            <div className="flex bg-white border border-line rounded-[9px] p-[3px] gap-[2px]">
              <button onClick={() => setView('grid')}
                className={cn('p-1.5 rounded-[6px] transition-colors', view === 'grid' ? 'bg-green-900 text-white' : 'text-ink-500 hover:text-ink-900')}>
                <LayoutGrid size={17} />
              </button>
              <button onClick={() => setView('list')}
                className={cn('p-1.5 rounded-[6px] transition-colors', view === 'list' ? 'bg-green-900 text-white' : 'text-ink-500 hover:text-ink-900')}>
                <List size={17} />
              </button>
            </div>
          </div>

          {/* Results count */}
          <div className="text-[14px] text-ink-500 mb-4">
            {isFetching && !isLoading ? (
              <Spinner size={14} className="inline mr-2" />
            ) : null}
            <strong className="text-ink-900">{total}</strong> businesses found
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Spinner size={28} className="text-green-700" />
            </div>
          ) : isError ? (
            <Empty
              title="Couldn't load businesses"
              description="Check your connection and try again."
              action={<Button variant="ghost" onClick={() => window.location.reload()}>Retry</Button>}
            />
          ) : businesses.length === 0 ? (
            <Empty
              title="No businesses match your filters"
              description="Try widening your search or resetting filters."
              action={<Button variant="ghost" onClick={() => setParams({})}>Reset filters</Button>}
            />
          ) : view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {businesses.map(b => (
                <BusinessCard key={b.id} business={b}
                  saved={saved.has(b.id)} onToggleSave={toggleSave} />
              ))}
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[14px]">
                  <thead>
                    <tr>
                      {['Business', 'Industry', 'Zone', 'Status', 'Rating', ''].map(h => (
                        <th key={h} className="text-left text-[11px] font-semibold tracking-[.06em] uppercase text-ink-500
                                               px-4 py-3 border-b border-line bg-green-50">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {businesses.map(b => (
                      <BusinessCard key={b.id} business={b} view="list"
                        saved={saved.has(b.id)} onToggleSave={toggleSave} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button variant="ghost" size="sm" disabled={page <= 1}
                onClick={() => set('page', String(page - 1))}>← Previous</Button>
              <span className="text-[14px] text-ink-500 px-2">
                Page {page} of {totalPages}
              </span>
              <Button variant="ghost" size="sm" disabled={page >= totalPages}
                onClick={() => set('page', String(page + 1))}>Next →</Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
