import { useParams, useNavigate } from 'react-router-dom';
import { Briefcase, Plus, ChevronRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useRFQs } from '@/hooks/useData';
import { PageHeader, Card, Button, StatusBadge, Spinner, Empty } from '@/components/ui';
import { fmtDate, getTier, daysLeft } from '@/lib/rbac';
import { cn } from '@/lib/utils';

export default function RFQPage() {
  const { id }      = useParams<{ id?: string }>();
  const { user, tenant } = useAuth();
  const navigate    = useNavigate();
  const { data: rfqs, isLoading } = useRFQs({ stateId: tenant.stateId });

  const canPost = user && (user.role === 'buyer' || getTier(user.role) >= 2);

  // If id param present, show simple detail placeholder
  if (id) {
    const rfq = rfqs?.find(r => r.id === id || r.ref_code === id);
    return (
      <>
        <div className="flex items-center gap-2 text-[13px] text-ink-500 mb-4">
          <button onClick={() => navigate('/rfq')} className="hover:text-green-700">RFQ Centre</button>
          <ChevronRight size={13} /><span>{rfq?.title ?? id}</span>
        </div>
        <PageHeader title={rfq?.title ?? 'RFQ Detail'} subtitle={rfq ? `${rfq.buyer_name} · ${rfq.industry}` : ''} />
        <div className="card p-8 text-center text-ink-500">
          <Briefcase size={32} className="mx-auto mb-3 text-green-700 opacity-50" />
          <p className="font-semibold">Full RFQ detail view — migrating next session.</p>
          <Button variant="ghost" size="sm" className="mt-4" onClick={() => navigate('/rfq')}>← Back</Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="RFQ Centre"
        subtitle={`Verified procurement requests — ${tenant.stateId === 'all' ? 'National' : tenant.stateId}.`}
        actions={canPost
          ? <Button variant="primary"><Plus size={15} /> Post an RFQ</Button>
          : undefined}
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size={24} className="text-green-700" /></div>
      ) : !rfqs?.length ? (
        <Empty title="No RFQs in your scope" icon={<Briefcase size={26} />} />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[14px] border-collapse">
              <thead>
                <tr className="bg-green-50 border-b border-line">
                  {['RFQ', 'Buyer', 'Budget', 'Deadline', 'Quotes', 'Status'].map(h => (
                    <th key={h} className="text-left text-[11px] uppercase tracking-[.06em] text-ink-500 font-semibold px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rfqs.map(r => {
                  const dl = daysLeft(r.deadline);
                  const stv = r.status === 'open' ? 'ok' : r.status === 'closing_soon' ? 'warn' : r.status === 'awarded' ? 'info' : 'neutral';
                  return (
                    <tr key={r.id} className="border-b border-line-2 hover:bg-green-50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/rfq/${r.id}`)}>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold">{r.title}</div>
                        <div className="text-[11px] text-ink-500 font-mono">{r.ref_code}</div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-500">{r.buyer_name}</td>
                      <td className="px-4 py-3.5 font-semibold">{r.budget_display ?? '—'}</td>
                      <td className="px-4 py-3.5">
                        {fmtDate(r.deadline)}
                        <div className={cn('text-[11px] font-semibold', dl <= 7 ? 'text-red-500' : 'text-ink-500')}>
                          {dl > 0 ? `${dl} days left` : 'closed'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5"><span className="chip">{r.rfq_quotes?.length ?? 0}</span></td>
                      <td className="px-4 py-3.5"><StatusBadge variant={stv as any}>{r.status.replace('_', ' ')}</StatusBadge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
