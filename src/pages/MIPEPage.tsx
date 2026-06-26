import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMipeListings } from '@/hooks/useData';
import { PageHeader, Card, Button, StatusBadge, Spinner, Empty } from '@/components/ui';
import { cn } from '@/lib/utils';

export default function MIPEPage() {
  const { user, tenant } = useAuth();
  const navigate = useNavigate();
  const { data: listings, isLoading } = useMipeListings({ stateId: tenant.stateId });

  return (
    <>
      <PageHeader
        title="MIPE Exchange"
        subtitle="Made-in-Nigeria Procurement & Trade Marketplace."
        actions={
          <div className="flex gap-2">
            <Button variant="ghost" size="sm"><Plus size={15} /> Post procurement need</Button>
            <Button variant="primary" size="sm"><Plus size={15} /> List my products</Button>
          </div>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={24} className="text-green-700" /></div>
      ) : !listings?.length ? (
        <Empty title="No listings in your scope" icon={<ShoppingCart size={26} />} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {listings.map(l => {
            const isCat = l.listing_type === 'catalogue';
            return (
              <Card key={l.id}
                className={cn('p-5 flex flex-col cursor-pointer hover:shadow hover:-translate-y-0.5 transition-all border-l-[3px]',
                  isCat ? 'border-l-brass-600' : 'border-l-green-600')}
                onClick={() => navigate(`/mipe/${l.id}`)}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={cn('text-[11px] font-bold tracking-[.08em] uppercase px-2.5 py-1 rounded-full',
                    isCat ? 'bg-brass-100 text-brass-700' : 'bg-green-50 text-green-700')}>
                    {isCat ? 'Supplier Catalogue' : 'Procurement Need'}
                  </span>
                  <StatusBadge variant={l.status === 'open' ? 'ok' : 'warn'}>
                    {l.status}
                  </StatusBadge>
                </div>
                <div className="font-bold text-[15px] leading-snug mb-1">{l.title}</div>
                <div className="text-[12.5px] text-ink-500 mb-auto">
                  {isCat ? l.seller_name : l.buyer_name} · {l.industry}
                </div>
                <div className="flex justify-between items-end pt-4 mt-4 border-t border-line-2">
                  <div>
                    {isCat
                      ? <div className="font-bold text-[14px] text-brass-700">
                          ₦{l.price_per_unit?.toLocaleString()} / {l.unit}
                        </div>
                      : <div className="font-bold text-[14px] text-green-700">{l.budget_display ?? '—'}</div>}
                    <div className="text-[11px] text-ink-500">{l.mipe_offers?.length ?? 0} offers</div>
                  </div>
                  <span className="text-[13px] font-semibold text-green-700 flex items-center gap-1">
                    View →
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
