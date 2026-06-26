import { useNavigate } from 'react-router-dom';
import { ShieldCheck, UserPlus, Layers } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useBusinesses } from '@/hooks/useBusinesses';
import { PageHeader, Card, Button, Spinner } from '@/components/ui';
import { INDUSTRIES } from '@/lib/rbac';

export default function NetworkPage() {
  const { tenant } = useAuth();
  const navigate   = useNavigate();
  const { data, isLoading } = useBusinesses({ stateId: tenant.stateId !== 'all' ? tenant.stateId : undefined, perPage: 8 });
  const businesses = data?.data ?? [];

  return (
    <>
      <PageHeader title="Networking Hub" subtitle="Discover members, build connections and find collaborators." />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        {/* Suggested connections */}
        <div>
          <h3 className="font-bold text-[18px] mb-4">Suggested connections</h3>
          {isLoading ? (
            <div className="flex justify-center py-16"><Spinner size={24} className="text-green-700" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {businesses.map(b => (
                <Card key={b.id}
                  className="p-4 flex items-center gap-3 cursor-pointer hover:border-green-500 hover:shadow-sm transition-all"
                  onClick={() => navigate(`/business/${b.id}`)}>
                  <div className="w-12 h-12 rounded-xl text-white grid place-items-center font-bold text-[18px] flex-none"
                       style={{ background: b.tone }}>{b.initials}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[14px] truncate flex items-center gap-1.5">
                      {b.name}
                      {b.verification === 'verified' && <ShieldCheck size={13} className="text-green-700 flex-none" />}
                    </div>
                    <div className="text-[12px] text-ink-500">{b.industry} · {b.rating.toFixed(1)}★</div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={e => { e.stopPropagation(); }}>
                    <UserPlus size={13} /> Connect
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Industry groups */}
        <Card className="p-5">
          <h4 className="font-bold text-[16px] mb-4">Industry groups</h4>
          <div className="divide-y divide-line-2">
            {INDUSTRIES.slice(0, 8).map(ind => (
              <div key={ind} className="flex items-center gap-3 py-3">
                <div className="w-8 h-8 rounded-[9px] bg-green-50 text-green-700 grid place-items-center flex-none">
                  <Layers size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[13.5px] truncate">{ind}</div>
                  <div className="text-[11px] text-ink-500">NASSI chapter group</div>
                </div>
                <Button variant="ghost" size="sm">Join</Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
