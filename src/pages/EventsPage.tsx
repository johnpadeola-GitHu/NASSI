import { useState } from 'react';
import { MapPin, Calendar, Video, Users } from 'lucide-react';
import { PageHeader, Card, Button, StatusBadge } from '@/components/ui';
import { cn } from '@/lib/utils';

const EVENTS = [
  { id:'EVT-21', title:'Oyo State Chapter AGM 2026', date:'2026-07-08', mode:'In-person', venue:'Premier Hotel, Ibadan', registered: true },
  { id:'EVT-22', title:'MIPE Buyer–Supplier Forum',  date:'2026-07-15', mode:'Hybrid',    venue:'Lagos & Online', registered: false },
  { id:'EVT-23', title:'Digital Bookkeeping for SMEs (Workshop)', date:'2026-07-19', mode:'Online', venue:'Zoom', registered: false },
  { id:'EVT-24', title:'Ibadan Zone Members Networking Night', date:'2026-07-22', mode:'In-person', venue:'Mauve 21, Ibadan', registered: true },
];

export default function EventsPage() {
  const [events, setEvents] = useState(EVENTS);

  function toggle(id: string) {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, registered: !e.registered } : e));
  }

  function daysAway(d: string) {
    return Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);
  }

  const ModeIcon = ({ mode }: { mode: string }) =>
    mode === 'Online'    ? <Video size={13} className="text-ink-400" /> :
    mode === 'In-person' ? <MapPin size={13} className="text-ink-400" /> :
    <Users size={13} className="text-ink-400" />;

  return (
    <>
      <PageHeader title="Events & Training" subtitle="Chapter events, workshops and certification programmes." />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {events.map(e => {
          const dl = daysAway(e.date);
          const d  = new Date(e.date);
          return (
            <Card key={e.id} className="p-5 flex gap-5">
              {/* Date block */}
              <div className="w-14 text-center flex-none">
                <div className="text-[28px] font-bold leading-none text-green-700">{d.getDate()}</div>
                <div className="text-[11px] uppercase font-semibold text-ink-500 mt-0.5">
                  {d.toLocaleDateString('en', { month: 'short' })}
                </div>
              </div>
              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-[16px] leading-snug">{e.title}</h3>
                  {e.registered && <StatusBadge variant="ok">Registered</StatusBadge>}
                </div>
                <div className="flex items-center gap-3 flex-wrap text-[12.5px] text-ink-500 mb-4">
                  <span className="flex items-center gap-1"><ModeIcon mode={e.mode} />{e.venue}</span>
                  <span className="chip chip-ink">{e.mode}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={cn('text-[12px] font-semibold', dl < 7 ? 'text-red-500' : 'text-ink-500')}>
                    {dl > 0 ? `${dl} days away` : 'Today'}
                  </span>
                  <Button
                    variant={e.registered ? 'ghost' : 'primary'}
                    size="sm"
                    onClick={() => toggle(e.id)}
                  >
                    {e.registered ? 'Cancel' : 'Register'}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
