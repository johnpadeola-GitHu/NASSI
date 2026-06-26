import { useNavigate } from 'react-router-dom';
import {
  Eye, Handshake, Briefcase, Star, Users, CheckCircle2,
  Layers, TrendingUp, ShoppingCart, Award, Download,
  Target, ChevronRight, ExternalLink, Building2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useBusinesses } from '@/hooks/useBusinesses';
import { useChapterStats, useRFQs, useMipeListings } from '@/hooks/useData';
import { KpiCard, PageHeader, Card, Button, StatusBadge, Spinner } from '@/components/ui';
import { MiniBars, ProgressBar } from '@/components/shared/Charts';
import { getTier, STATES, fmtAmount, fmtDate } from '@/lib/rbac';
import { cn } from '@/lib/utils';

/* ── Seed chart data (replaced by real analytics in next session) ── */
const GROWTH_12  = [12,18,15,24,28,22,34,31,42,38,47,53];
const PROCURE_12 = [80,95,110,98,130,145,160,150,185,200,220,240];
const VIEWS_12   = [42,58,51,67,73,62,88,79,94,86,102,118];

/* ── Mock opportunity matches ── */
const OPPS = [
  { id: 'OPP-501', title: 'BOI SME Equipment Loan', tag: 'Funding', amount: 'Up to ₦50M', org: 'Bank of Industry', days: 50 },
  { id: 'OPP-502', title: 'Made-in-Nigeria Export Grant', tag: 'Grant', amount: '₦5M – ₦15M', org: 'NEPC', days: 34 },
  { id: 'OPP-503', title: 'NASSI–SMEDAN Lean Manufacturing', tag: 'Training', amount: 'Free', org: 'SMEDAN', days: 14 },
];

/* ── Mock announcements ── */
const ANNOS = [
  { id: 1, title: '2026 Membership Renewal Now Open', from: 'National Secretariat', date: '2026-06-20', pinned: true },
  { id: 2, title: 'New Verification Standard for Agro-Processors', from: 'Standards Committee', date: '2026-06-17', pinned: false },
];

// ─────────────────────────────────────────────────────────────────────────────
// Member dashboard
// ─────────────────────────────────────────────────────────────────────────────
function MemberDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: bizData } = useBusinesses({ stateId: user?.stateId, verified: true });
  const myBiz = bizData?.data?.[0];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name.split(' ')[0]}`}
        subtitle="Your business at a glance across NASSI Connect+."
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => navigate(`/business/${user?.bizId}`)}>
              <Eye size={15} /> View my profile
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/rfq')}>
              <Briefcase size={15} /> Browse RFQs
            </Button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={<Eye size={19} />}      value="1,284" label="Profile views"  delta={12} />
        <KpiCard icon={<Handshake size={19} />} value={myBiz?.connection_count ?? 200} label="Connections" delta={8} />
        <KpiCard icon={<Briefcase size={19} />} value="6"    label="Active quotes"  delta={-3} color="text-blue-600" />
        <KpiCard icon={<Star size={19} />}      value={(myBiz?.rating ?? 4.5).toFixed(1)} label="Avg. rating" delta={2} color="text-brass-600" />
      </div>

      {/* Charts + verification */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5 mb-6">
        <Card className="p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-[18px]">Profile views — last 12 weeks</h3>
            <span className="chip chip-brass">+12% vs prev</span>
          </div>
          <MiniBars data={VIEWS_12} color="#C99A3C" height={90} />
          <p className="text-[13px] text-ink-500 mt-3">Buyers from Lagos, Oyo and Kano viewed your products most.</p>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-[18px] mb-4">Verification status</h3>
          <StatusBadge variant={myBiz?.verification === 'verified' ? 'ok' : 'warn'} >
            {myBiz?.verification === 'verified' ? 'Business verified' : 'Pending verification'}
          </StatusBadge>
          <div className="divide-y divide-line-2 mt-4">
            {[
              ['RC Number',      myBiz?.rc_number ?? '—'],
              ['Certifications', myBiz?.certs?.join(', ') || 'None yet'],
              ['Chapter',        `${myBiz?.state?.name ?? '—'} › ${myBiz?.zone?.name ?? '—'}`],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3 py-2.5">
                <div className="w-7 h-7 rounded-[8px] bg-green-50 text-green-700 grid place-items-center flex-none">
                  <CheckCircle2 size={14} />
                </div>
                <div><div className="text-[12px] text-ink-500">{k}</div><div className="font-semibold text-[14px]">{v}</div></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Opportunities */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-[19px]">Opportunities matched to you</h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/opportunities')}>
            View all <ChevronRight size={14} />
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {OPPS.map(o => <OppCard key={o.id} opp={o} />)}
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Buyer dashboard
// ─────────────────────────────────────────────────────────────────────────────
function BuyerDashboard() {
  const { user, tenant } = useAuth();
  const navigate = useNavigate();
  const { data: rfqData } = useRFQs({ stateId: tenant.stateId });
  const rfqs = rfqData?.slice(0, 4) ?? [];

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.name.split(' ')[0]}`}
        subtitle="Source verified Made-in-Nigeria suppliers and manage procurement."
        actions={
          <Button variant="primary" onClick={() => navigate('/mipe')}>
            <ShoppingCart size={15} /> Post procurement request
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={<Briefcase size={19} />}  value="4"   label="Active RFQs"        delta={0} />
        <KpiCard icon={<ShoppingCart size={19} />} value="37" label="Quotes received"    delta={15} color="text-brass-600" />
        <KpiCard icon={<Handshake size={19} />}  value="12"  label="Suppliers engaged"  delta={6} />
        <KpiCard icon={<TrendingUp size={19} />} value="₦68M" label="Awarded value"     delta={9} color="text-green-700" />
      </div>

      <Card className="mb-6 overflow-hidden">
        <div className="flex justify-between items-center p-5 pb-0">
          <h3 className="font-bold text-[18px]">Your open RFQs</h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/rfq')}>View all</Button>
        </div>
        <div className="overflow-x-auto">
          <RFQMiniTable rfqs={rfqs} />
        </div>
      </Card>

      <div>
        <h3 className="font-bold text-[19px] mb-3">Recommended suppliers</h3>
        <SupplierMiniList />
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin dashboard (zone / state / national)
// ─────────────────────────────────────────────────────────────────────────────
function AdminDashboard() {
  const { user, tenant, scopeLabel } = useAuth();
  const navigate = useNavigate();
  const tier = getTier(user!.role);
  const { data: stats, isLoading } = useChapterStats(tenant.stateId);
  const { data: bizData } = useBusinesses({ stateId: tenant.stateId !== 'all' ? tenant.stateId : undefined, perPage: 6 });
  const businesses = bizData?.data ?? [];
  const isNational = tenant.stateId === 'all';

  return (
    <>
      <PageHeader
        title={`${user?.role.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} Console`}
        subtitle={`Federation scope: ${scopeLabel}`}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => navigate('/analytics')}>
              <TrendingUp size={15} /> Full analytics
            </Button>
            <Button variant="primary" size="sm">
              <Download size={15} /> Export report
            </Button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 flex items-center justify-center h-[110px]">
              <Spinner size={20} className="text-green-700" />
            </div>
          ))
        ) : (
          <>
            <KpiCard icon={<Users size={19} />}        value={stats?.totalBiz ?? '—'}    label="Total members"    delta={7} />
            <KpiCard icon={<CheckCircle2 size={19} />} value={stats?.verifiedBiz ?? '—'} label="Verified"         delta={11} color="text-green-700" />
            <KpiCard icon={<Briefcase size={19} />}    value={stats?.totalRfqs ?? '—'}   label="Active RFQs"      delta={4}  color="text-brass-600" />
            <KpiCard icon={<Layers size={19} />}       value={stats?.industries ?? '—'}  label="Industry sectors" delta={2}  color="text-blue-600" />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5 mb-6">
        <Card className="p-5">
          <h3 className="font-bold text-[18px] mb-1">Membership growth</h3>
          <p className="text-[13px] text-ink-500 mb-4">New verified members per month — {scopeLabel}</p>
          <MiniBars data={GROWTH_12} color="#C99A3C" height={90} />
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-[18px] mb-4">{isNational ? 'State chapters' : 'Zones'}</h3>
          <div className="space-y-3">
            {(isNational ? STATES : (STATES.find(s => s.id === user?.stateId)?.zones ?? []).map(z => ({ id: z.id, name: z.name }))).slice(0, 5).map((item: { id: string; name: string }) => {
              const count = isNational
                ? (bizData?.data ?? []).filter(b => b.state_id === item.id).length
                : (bizData?.data ?? []).filter(b => b.zone_id === item.id).length;
              const pct = Math.min(100, (count / 60) * 100);
              return (
                <div key={item.id}>
                  <div className="flex justify-between text-[13px] mb-1">
                    <span className="font-semibold">{item.name}</span>
                    <span className="text-ink-500">{count}</span>
                  </div>
                  <ProgressBar value={pct} />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent members */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-[19px]">Recent member activity</h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/directory')}>
            Open directory <ChevronRight size={14} />
          </Button>
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[14px] border-collapse">
              <thead>
                <tr className="bg-green-50 border-b border-line">
                  {['Business', 'Industry', 'Zone', 'Status', 'Rating'].map(h => (
                    <th key={h} className="text-left text-[11px] font-semibold uppercase tracking-[.06em] text-ink-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {businesses.map(b => (
                  <tr key={b.id} className="border-b border-line-2 hover:bg-green-50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/business/${b.id}`)}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-[9px] text-white grid place-items-center font-bold text-[12px] flex-none"
                             style={{ background: b.tone }}>{b.initials}</div>
                        <div>
                          <div className="font-semibold">{b.name}</div>
                          <div className="text-[11px] text-ink-500 font-mono">{b.rc_number}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-ink-700">{b.industry}</td>
                    <td className="px-4 py-3.5 text-ink-500">{b.zone?.name ?? b.zone_id}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge variant={b.verification === 'verified' ? 'ok' : 'warn'}>
                        {b.verification === 'verified' ? 'Verified' : 'Pending'}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">{b.rating.toFixed(1)}</td>
                  </tr>
                ))}
                {businesses.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-ink-500">No members in this scope yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared micro-components
// ─────────────────────────────────────────────────────────────────────────────
function OppCard({ opp }: { opp: typeof OPPS[0] }) {
  const tagColor: Record<string, string> = {
    Funding: 'text-green-700 bg-green-50 border-green-100',
    Grant:   'text-brass-700 bg-brass-100 border-[#EFE0BD]',
    Training:'text-purple-700 bg-purple-50 border-purple-100',
  };
  return (
    <Card className="p-4 flex flex-col">
      <span className={cn('chip text-[11px] mb-3 self-start', tagColor[opp.tag] ?? '')}>{opp.tag}</span>
      <div className="font-bold text-[15px] leading-snug mb-1.5">{opp.title}</div>
      <div className="text-[12.5px] text-ink-500 mb-auto">{opp.org}</div>
      <div className="flex justify-between items-center pt-3 mt-3 border-t border-line-2">
        <div>
          <div className="font-bold text-[14px] text-green-700">{opp.amount}</div>
          <div className={cn('text-[11px] font-semibold', opp.days < 14 ? 'text-red-500' : 'text-ink-500')}>
            {opp.days} days left
          </div>
        </div>
        <Button variant="ghost" size="sm">Apply</Button>
      </div>
    </Card>
  );
}

function RFQMiniTable({ rfqs }: { rfqs: any[] }) {
  const navigate = useNavigate();
  if (!rfqs.length) return <p className="p-5 text-ink-500 text-[14px]">No active RFQs.</p>;
  return (
    <table className="w-full text-[14px] border-collapse">
      <thead>
        <tr className="bg-green-50 border-b border-line">
          {['RFQ', 'Budget', 'Deadline', 'Quotes', 'Status'].map(h => (
            <th key={h} className="text-left text-[11px] uppercase tracking-[.06em] text-ink-500 font-semibold px-4 py-3">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rfqs.map((r: any) => (
          <tr key={r.id} className="border-b border-line-2 hover:bg-green-50 cursor-pointer"
              onClick={() => navigate(`/rfq/${r.id}`)}>
            <td className="px-4 py-3">
              <div className="font-semibold">{r.title}</div>
              <div className="text-[11px] text-ink-500 font-mono">{r.ref_code}</div>
            </td>
            <td className="px-4 py-3 font-semibold">{r.budget_display ?? '—'}</td>
            <td className="px-4 py-3 text-ink-500">{fmtDate(r.deadline)}</td>
            <td className="px-4 py-3"><span className="chip">{r.rfq_quotes?.length ?? 0}</span></td>
            <td className="px-4 py-3">
              <StatusBadge variant={r.status === 'open' ? 'ok' : r.status === 'closing_soon' ? 'warn' : 'info'}>
                {r.status === 'open' ? 'Open' : r.status === 'closing_soon' ? 'Closing soon' : r.status}
              </StatusBadge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SupplierMiniList() {
  const navigate = useNavigate();
  const { data } = useBusinesses({ verified: true, perPage: 3 });
  const bibs = data?.data ?? [];
  if (!bibs.length) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {bibs.map(b => (
        <Card key={b.id} className="p-4 flex items-center gap-3 cursor-pointer hover:border-green-500 transition-colors"
              onClick={() => navigate(`/business/${b.id}`)}>
          <div className="w-10 h-10 rounded-xl text-white grid place-items-center font-bold text-[16px] flex-none"
               style={{ background: b.tone }}>{b.initials}</div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[14px] truncate">{b.name}</div>
            <div className="text-[12px] text-ink-500">{b.industry} · {b.rating.toFixed(1)}★</div>
          </div>
          <CheckCircle2 size={16} className="text-green-700 flex-none" />
        </Card>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main export — routes to correct dashboard by role
// ─────────────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  const tier = getTier(user.role);
  if (tier >= 2) return <AdminDashboard />;
  if (user.role === 'buyer') return <BuyerDashboard />;
  return <MemberDashboard />;
}
