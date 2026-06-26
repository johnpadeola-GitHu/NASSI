import { useState } from 'react';
import { Bookmark, Target, Clock } from 'lucide-react';
import { PageHeader, Card, Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const OPPORTUNITIES = [
  { id:'OPP-501', title:'BOI SME Equipment Loan (Single-digit interest)', type:'Loan', org:'Bank of Industry', deadline:'2026-08-15', amount:'Up to ₦50M', tag:'Funding' },
  { id:'OPP-502', title:'Made-in-Nigeria Export Readiness Grant', type:'Grant', org:'NEPC', deadline:'2026-07-30', amount:'₦5M – ₦15M', tag:'Grant' },
  { id:'OPP-503', title:'NASSI–SMEDAN Lean Manufacturing Training', type:'Training', org:'SMEDAN', deadline:'2026-07-10', amount:'Free', tag:'Training' },
  { id:'OPP-504', title:'Lagos Trade Fair 2026 — Subsidised Booths', type:'Event', org:'NACCIMA', deadline:'2026-09-01', amount:'50% subsidy', tag:'Event' },
  { id:'OPP-505', title:'AfCFTA Cross-border Supplier Programme', type:'Programme', org:'AfCFTA Secretariat', deadline:'2026-08-20', amount:'Varies', tag:'International' },
  { id:'OPP-506', title:'CBN Anchor Borrowers — Agro Cluster', type:'Funding', org:'Central Bank of Nigeria', deadline:'2026-07-25', amount:'Up to ₦25M', tag:'Funding' },
];

const TAGS = ['All', 'Funding', 'Grant', 'Training', 'Event', 'International'];
const TAG_COLORS: Record<string, string> = {
  Funding:       'text-green-700 bg-green-50 border-green-100',
  Grant:         'text-brass-700 bg-brass-100 border-[#EFE0BD]',
  Training:      'text-purple-700 bg-purple-50 border-purple-100',
  Event:         'text-pink-700 bg-pink-50 border-pink-100',
  International: 'text-blue-700 bg-blue-50 border-blue-100',
};

export default function OpportunitiesPage() {
  const [active, setActive] = useState('All');
  const [saved,  setSaved]  = useState<Set<string>>(new Set());

  const filtered = active === 'All' ? OPPORTUNITIES : OPPORTUNITIES.filter(o => o.tag === active);

  function daysLeft(d: string) {
    return Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);
  }

  return (
    <>
      <PageHeader
        title="Opportunities Hub"
        subtitle="Grants, loans, funding, training and programmes for NASSI members."
        actions={
          <Button variant="ghost" size="sm">
            <Bookmark size={15} /> Saved ({saved.size})
          </Button>
        }
      />

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap mb-6">
        {TAGS.map(t => (
          <button
            key={t}
            onClick={() => setActive(t)}
            className={cn(
              'px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors',
              active === t
                ? 'bg-green-900 text-white border-green-900'
                : 'bg-white text-ink-700 border-line hover:border-green-500',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(o => {
          const dl = daysLeft(o.deadline);
          const isSaved = saved.has(o.id);
          return (
            <Card key={o.id} className="p-5 flex flex-col">
              <div className="flex justify-between items-start mb-3">
                <span className={cn('chip text-[11px]', TAG_COLORS[o.tag])}>{o.tag}</span>
                <button
                  onClick={() => setSaved(prev => { const n = new Set(prev); n.has(o.id) ? n.delete(o.id) : n.add(o.id); return n; })}
                  className={cn('w-8 h-8 rounded-[8px] grid place-items-center transition-colors',
                    isSaved ? 'bg-brass-100 text-brass-700' : 'hover:bg-green-50 text-ink-300')}
                >
                  <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              </div>
              <div className="font-bold text-[15px] leading-snug mb-1.5">{o.title}</div>
              <div className="text-[12.5px] text-ink-500 mb-auto">{o.org}</div>
              <div className="flex items-end justify-between pt-4 mt-4 border-t border-line-2">
                <div>
                  <div className="font-bold text-[14px] text-green-700">{o.amount}</div>
                  <div className={cn('text-[11.5px] font-semibold flex items-center gap-1 mt-0.5', dl < 14 ? 'text-red-500' : 'text-ink-500')}>
                    <Clock size={11} /> {dl > 0 ? `${dl} days left` : 'Closed'}
                  </div>
                </div>
                <Button variant="ghost" size="sm">Apply</Button>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
