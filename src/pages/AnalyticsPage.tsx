import { Download, TrendingUp, ShieldCheck, ShoppingCart, Handshake } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useChapterStats } from '@/hooks/useData';
import { KpiCard, PageHeader, Card, Button, Spinner } from '@/components/ui';
import { MiniBars, ProgressBar } from '@/components/shared/Charts';
import { STATES } from '@/lib/rbac';

const GROWTH   = [120,135,128,150,165,158,182,190,210,225,240,268];
const PROCURE  = [80,95,110,98,130,145,160,150,185,200,220,240];

export default function AnalyticsPage() {
  const { tenant, scopeLabel } = useAuth();
  const { data: stats, isLoading } = useChapterStats(tenant.stateId);
  const isNational = tenant.stateId === 'all';

  return (
    <>
      <PageHeader
        title="Analytics & Reporting"
        subtitle={`Performance across ${scopeLabel}.`}
        actions={
          <Button variant="ghost" size="sm">
            <Download size={15} /> Export
          </Button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {isLoading ? Array.from({length:4}).map((_,i) => (
          <div key={i} className="card p-5 flex items-center justify-center h-[110px]">
            <Spinner size={20} className="text-green-700" />
          </div>
        )) : (
          <>
            <KpiCard icon={<TrendingUp size={19}/>}   value="+18%"                    label="Membership growth (YoY)" delta={18} />
            <KpiCard icon={<ShieldCheck size={19}/>}  value={stats ? `${Math.round((stats.verifiedBiz/Math.max(stats.totalBiz,1))*100)}%` : '—'} label="Verification rate" delta={6} />
            <KpiCard icon={<ShoppingCart size={19}/>} value="142"                     label="Procurement awards" delta={12} color="text-brass-600" />
            <KpiCard icon={<Handshake size={19}/>}    value="2,841"                   label="Connections made"  delta={9}  />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <Card className="p-5">
          <h3 className="font-bold text-[17px] mb-4">Membership growth — monthly</h3>
          <MiniBars data={GROWTH} color="#1A6B52" height={90} />
        </Card>
        <Card className="p-5">
          <h3 className="font-bold text-[17px] mb-4">Procurement value — monthly (₦M)</h3>
          <MiniBars data={PROCURE} color="#C99A3C" height={90} />
        </Card>
      </div>

      {/* Chapter table */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-line">
          <h3 className="font-bold text-[17px]">{isNational ? 'State chapter performance' : 'Zone performance'}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[14px] border-collapse">
            <thead>
              <tr className="bg-green-50">
                {['Chapter', 'Members', 'Verified', 'RFQs', 'Growth'].map(h => (
                  <th key={h} className="text-left text-[11px] uppercase tracking-[.06em] text-ink-500 font-semibold px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STATES.map((s, i) => {
                const members  = [39,49,42,45,45][i];
                const verified = Math.floor(members * 0.6);
                const rfqs     = [6,4,3,5,3][i];
                const growth   = [18,14,22,9,12][i];
                return (
                  <tr key={s.id} className="border-b border-line-2 hover:bg-green-50 transition-colors">
                    <td className="px-4 py-3.5 font-semibold">{s.name}</td>
                    <td className="px-4 py-3.5">{members}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span>{verified}</span>
                        <ProgressBar value={(verified/members)*100} height={5} className="w-20 flex-none" />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">{rfqs}</td>
                    <td className="px-4 py-3.5">
                      <span className="status-badge status-ok">+{growth}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
