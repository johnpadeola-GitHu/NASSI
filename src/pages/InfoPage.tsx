import { Pin, Download, FileText } from 'lucide-react';
import { PageHeader, Card } from '@/components/ui';
import { cn } from '@/lib/utils';

const ANNOUNCEMENTS = [
  { id:1, title:'2026 Membership Renewal Now Open', body:'All members are advised to renew before 31 July to remain eligible for MIPE procurement listings.', from:'National Secretariat', date:'2026-06-20', pinned:true },
  { id:2, title:'New Verification Standard for Agro-Processors', body:'Updated SON/NAFDAC document requirements take effect 1 August 2026.', from:'National Standards Committee', date:'2026-06-17', pinned:false },
  { id:3, title:'Oyo State Chapter Welcomes 28 New Members', body:'Congratulations to our newest industrialists across the five zones.', from:'Oyo State Chapter', date:'2026-06-14', pinned:false },
];

const DOCS = [
  '2026 Membership Handbook.pdf',
  'MIPE Procurement Guidelines.pdf',
  'SON Certification Checklist.pdf',
  'Chapter Constitution.pdf',
];

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
}

export default function InfoPage() {
  return (
    <>
      <PageHeader title="Information Centre" subtitle="Announcements, circulars and executive updates." />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        {/* Announcements */}
        <div className="space-y-4">
          {ANNOUNCEMENTS.map(a => (
            <Card key={a.id} className={cn('p-5', a.pinned && 'border-l-[3px] border-l-brass-600')}>
              {a.pinned && (
                <span className="chip chip-brass mb-3 inline-flex items-center gap-1 text-[11px]">
                  <Pin size={10} /> Pinned
                </span>
              )}
              <h3 className="font-bold text-[18px] mb-1">{a.title}</h3>
              <div className="text-[12.5px] text-ink-500 mb-3">{a.from} · {fmtDate(a.date)}</div>
              <p className="text-ink-700 leading-relaxed">{a.body}</p>
            </Card>
          ))}
        </div>

        {/* Resource library */}
        <Card className="p-5">
          <h4 className="font-bold text-[16px] mb-4">Resource library</h4>
          <div className="divide-y divide-line-2">
            {DOCS.map(f => (
              <div key={f} className="flex items-center gap-3 py-3 cursor-pointer hover:bg-green-50 -mx-2 px-2 rounded transition-colors">
                <FileText size={16} className="text-green-600 flex-none" />
                <span className="flex-1 text-[13.5px] font-medium">{f}</span>
                <Download size={15} className="text-ink-300 flex-none" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
