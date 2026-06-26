import { useNavigate } from 'react-router-dom';
import { Star, Bookmark, ShieldCheck } from 'lucide-react';
import type { Business } from '@/types/database';
import { cn } from '@/lib/utils';

interface Props {
  business: Business;
  saved?: boolean;
  onToggleSave?: (id: string) => void;
  view?: 'grid' | 'list';
}

export function BusinessCard({ business: b, saved, onToggleSave, view = 'grid' }: Props) {
  const navigate = useNavigate();

  if (view === 'list') {
    return (
      <tr
        className="hover:bg-green-50 cursor-pointer transition-colors"
        onClick={() => navigate(`/business/${b.id}`)}
      >
        <td className="px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-[10px] grid place-items-center text-white font-bold text-[13px] flex-none"
              style={{ background: b.tone }}
            >
              {b.initials}
            </div>
            <div>
              <div className="font-semibold text-[14px] flex items-center gap-1.5">
                {b.name}
                {b.verification === 'verified' && (
                  <ShieldCheck size={13} className="text-green-700 flex-none" />
                )}
              </div>
              <div className="text-[11px] text-ink-500 font-mono">{b.rc_number}</div>
            </div>
          </div>
        </td>
        <td className="px-4 py-3.5 text-[14px] text-ink-700">{b.industry}</td>
        <td className="px-4 py-3.5 text-[14px] text-ink-500">{b.zone?.name ?? b.zone_id}</td>
        <td className="px-4 py-3.5">
          <span className={cn(
            'status-badge',
            b.verification === 'verified' ? 'status-ok' : 'status-warn',
          )}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {b.verification === 'verified' ? 'Verified' : 'Pending'}
          </span>
        </td>
        <td className="px-4 py-3.5 text-[14px] font-semibold">{b.rating.toFixed(1)}</td>
        <td className="px-4 py-3.5 text-ink-300">›</td>
      </tr>
    );
  }

  return (
    <div
      className="bg-white border border-line rounded-DEFAULT overflow-hidden cursor-pointer flex flex-col
                 transition-all duration-150 hover:shadow hover:border-green-600 hover:-translate-y-0.5 group"
      onClick={() => navigate(`/business/${b.id}`)}
    >
      {/* Cover */}
      <div className="h-[74px] relative" style={{ background: `linear-gradient(120deg, ${b.tone}, ${b.tone}cc)` }}>
        {b.featured && (
          <span className="absolute top-2.5 left-3 chip chip-brass text-[11px]">
            <Star size={10} fill="currentColor" /> Featured
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Logo */}
        <div
          className="w-[54px] h-[54px] rounded-xl border-[3px] border-white -mt-10 mb-2.5 relative
                     grid place-items-center text-white font-bold text-[20px] shadow-sm flex-none"
          style={{ background: b.tone }}
        >
          {b.initials}
        </div>

        {/* Name */}
        <div className="font-bold text-[16px] leading-snug flex items-center gap-1.5 flex-wrap">
          {b.name}
          {b.verification === 'verified' && (
            <span className="badge-verify">
              <ShieldCheck size={10} />
              Verified
            </span>
          )}
        </div>
        <div className="text-[12.5px] text-ink-500 mt-0.5">{b.industry} · {b.city}, {b.state?.name?.replace(' State', '')}</div>

        {/* Products */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {b.products.slice(0, 2).map(p => (
            <span key={p} className="chip chip-ink">{p}</span>
          ))}
          {b.products.length > 2 && (
            <span className="chip chip-ink">+{b.products.length - 2}</span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3.5 border-t border-line-2">
          <div className="flex items-center gap-1 text-[13px] font-semibold">
            <Star size={13} fill="#C99A3C" className="text-brass-500" />
            <span className="text-brass-700">{b.rating.toFixed(1)}</span>
            <span className="text-ink-300 text-[12px] font-normal">({b.review_count})</span>
          </div>
          <button
            className="w-[34px] h-[34px] rounded-[9px] grid place-items-center text-ink-300 hover:text-brass-600 hover:bg-brass-100 transition-colors"
            onClick={e => { e.stopPropagation(); onToggleSave?.(b.id); }}
            title={saved ? 'Remove bookmark' : 'Save'}
          >
            <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} className={saved ? 'text-brass-600' : ''} />
          </button>
        </div>
      </div>
    </div>
  );
}
