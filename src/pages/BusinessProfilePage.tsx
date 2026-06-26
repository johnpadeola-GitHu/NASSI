import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, MapPin, Briefcase, Clock, Star, Handshake,
  Share2, Bookmark, Award, Phone, Mail, Globe, FileText,
  Users, Package, Wrench, Image, CheckCircle2, MessageSquare,
  ChevronRight, AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useBusiness, useVerifyBusiness } from '@/hooks/useBusinesses';
import { Button, Empty, PageHeader, Spinner, StatusBadge, Card, VerifiedBadge } from '@/components/ui';
import { fmtDate, getTier, canVerify } from '@/lib/rbac';
import { cn } from '@/lib/utils';
import type { Business } from '@/types/database';

type Tab = 'overview' | 'products' | 'services' | 'gallery' | 'certifications' | 'reviews' | 'contact';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview',        label: 'Overview',        icon: <Briefcase size={15} /> },
  { id: 'products',        label: 'Products',         icon: <Package size={15} /> },
  { id: 'services',        label: 'Services',         icon: <Wrench size={15} /> },
  { id: 'gallery',         label: 'Gallery',          icon: <Image size={15} /> },
  { id: 'certifications',  label: 'Certifications',   icon: <Award size={15} /> },
  { id: 'reviews',         label: 'Reviews',          icon: <Star size={15} /> },
  { id: 'contact',         label: 'Contact',          icon: <Phone size={15} /> },
];

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-line-2 last:border-0">
      <div className="w-8 h-8 rounded-[9px] bg-green-50 text-green-700 grid place-items-center flex-none">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[12px] text-ink-500">{label}</div>
        <div className="font-semibold text-[14px] truncate">{value}</div>
      </div>
    </div>
  );
}

function TabContent({ tab, business }: { tab: Tab; business: Business }) {
  if (tab === 'products') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {business.products.length === 0
          ? <Empty title="No products listed" description="This business hasn't listed products yet." />
          : business.products.map(p => (
            <div key={p} className="card overflow-hidden">
              <div className="h-[120px] grid place-items-center text-4xl"
                   style={{ background: `${business.tone}14` }}>📦</div>
              <div className="p-4">
                <div className="font-bold text-[14px]">{p}</div>
                <div className="text-[12px] text-ink-500 mt-1">Made in {business.state?.name ?? '—'}</div>
                <Button variant="ghost" size="sm" className="w-full mt-3">Request quote</Button>
              </div>
            </div>
          ))
        }
      </div>
    );
  }

  if (tab === 'services') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {business.services.map(s => (
          <div key={s} className="card p-4 flex gap-3 items-start">
            <div className="w-10 h-10 rounded-[11px] bg-green-50 text-green-700 grid place-items-center flex-none">
              <Wrench size={18} />
            </div>
            <div>
              <div className="font-bold">{s}</div>
              <div className="text-[13px] text-ink-500 mt-0.5">
                Available to members & buyers within {business.state?.name} and nationwide on contract.
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tab === 'gallery') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[0,1,2,3,4,5].map(i => (
          <div key={i} className="aspect-[4/3] rounded-DEFAULT grid place-items-center text-3xl"
               style={{ background: `linear-gradient(${120+i*30}deg,${business.tone}22,${business.tone}55)` }}>
            🏭
          </div>
        ))}
      </div>
    );
  }

  if (tab === 'certifications') {
    if (business.certs.length === 0) {
      return <Empty title="No certifications listed" description="This business has not uploaded certifications yet." />;
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {business.certs.map(c => (
          <div key={c} className="card p-5 text-center">
            <div className="w-12 h-12 rounded-[14px] bg-green-100 text-green-700 grid place-items-center mx-auto mb-3">
              <Award size={22} />
            </div>
            <div className="font-bold">{c}</div>
            <div className="text-[12px] text-ink-500 mt-1">Verified {fmtDate(business.verified_at ?? business.created_at)}</div>
          </div>
        ))}
      </div>
    );
  }

  if (tab === 'reviews') {
    const mockReviews = [
      { name: 'Folake O.', text: 'Excellent quality and delivery was on time. Will order again.', rating: 5 },
      { name: 'Chinedu E.', text: 'Good products, responsive team. Pricing competitive for bulk.', rating: 4 },
      { name: 'Aisha B.',  text: 'Reliable supplier for our procurement needs.', rating: 5 },
    ];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
        <div className="space-y-4">
          {mockReviews.map(r => (
            <div key={r.name} className="card p-5">
              <div className="flex justify-between mb-2">
                <div className="font-bold">{r.name}</div>
                <div className="text-brass-600">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
              </div>
              <p className="text-ink-700 text-[14px]">{r.text}</p>
            </div>
          ))}
        </div>
        <div className="card p-5 text-center">
          <div className="text-[48px] font-bold tracking-tight text-brass-700">{business.rating.toFixed(1)}</div>
          <div className="text-brass-600 text-[20px] mb-1">★★★★★</div>
          <div className="text-[13px] text-ink-500">{business.review_count} verified reviews</div>
        </div>
      </div>
    );
  }

  if (tab === 'contact') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
        <div className="card p-5">
          <div className="divide-y divide-line-2">
            <InfoRow icon={<Phone size={15} />}   label="Phone"     value={business.phone    ?? '—'} />
            <InfoRow icon={<Mail size={15} />}    label="Email"     value={business.email    ?? '—'} />
            <InfoRow icon={<MapPin size={15} />}  label="Address"   value={`${business.city ?? '—'}, ${business.state?.name ?? '—'}`} />
            <InfoRow icon={<Globe size={15} />}   label="Website"   value={business.website  ?? '—'} />
            <InfoRow icon={<FileText size={15} />}label="RC Number" value={<span className="font-mono">{business.rc_number ?? '—'}</span>} />
          </div>
        </div>
        <div className="card p-5 bg-green-50">
          <h4 className="font-bold text-[17px] mb-2">Get in touch</h4>
          <p className="text-[13px] text-ink-500 mb-4">Connect or request a quote to start a conversation through NASSI Connect+.</p>
          <Button variant="primary" className="w-full mb-2">Request a quote</Button>
          <Button variant="ghost" className="w-full">Connect</Button>
        </div>
      </div>
    );
  }

  // Overview (default)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
      <div className="space-y-5">
        <div className="card p-5">
          <h3 className="font-bold text-[18px] mb-3">Company overview</h3>
          <p className="text-ink-700 leading-relaxed">
            {business.name} is a {(business.established ?? 2020) < 2015 ? 'well-established' : 'growing'}{' '}
            {business.industry.toLowerCase()} business based in {business.city}, {business.state?.name}.
            Operating since {business.established} with a team of {business.staff_count},{' '}
            the company is a registered member of the NASSI {business.state?.name} Chapter
            ({business.zone?.name}) and is committed to producing quality Made-in-Nigeria goods
            for local and national markets.
          </p>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-line rounded-DEFAULT overflow-hidden bg-white">
          {[
            ['Est.', business.established ?? '—'],
            ['Employees', business.staff_count ?? '—'],
            ['Orders', business.orders_count],
            ['Connections', business.connection_count],
          ].map(([label, value], i) => (
            <div key={label} className={cn('p-4 sm:p-5', i < 3 && 'border-r border-line-2 sm:border-line-2')}>
              <div className="text-[24px] font-bold tracking-tight">{value}</div>
              <div className="text-[12.5px] text-ink-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Top products */}
        <div>
          <h3 className="font-bold text-[18px] mb-3">Top products</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {business.products.slice(0, 3).map(p => (
              <div key={p} className="card overflow-hidden">
                <div className="h-[100px] grid place-items-center text-3xl"
                     style={{ background: `${business.tone}14` }}>📦</div>
                <div className="p-3"><div className="font-bold text-[13px]">{p}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        <div className="card p-5">
          <h4 className="font-bold text-[15px] mb-3">Business information</h4>
          <div className="divide-y divide-line-2">
            <InfoRow icon={<Briefcase size={15} />} label="Industry"      value={business.industry} />
            <InfoRow icon={<MapPin size={15} />}    label="Chapter / Zone" value={business.zone?.name ?? '—'} />
            <InfoRow icon={<FileText size={15} />}  label="RC Number"     value={<span className="font-mono text-[13px]">{business.rc_number ?? '—'}</span>} />
            <InfoRow icon={<Users size={15} />}     label="Owner"         value={business.owner_id.slice(0, 8) + '…'} />
          </div>
        </div>

        {/* Related businesses placeholder */}
        <div className="card p-5">
          <h4 className="font-bold text-[15px] mb-3">Related businesses</h4>
          <p className="text-[13px] text-ink-500">View more {business.industry} businesses in the{' '}
            <a href="/directory" className="text-green-700 font-semibold hover:underline">Member Directory</a>.</p>
        </div>
      </div>
    </div>
  );
}

export default function BusinessProfilePage() {
  const { id }      = useParams<{ id: string }>();
  const navigate    = useNavigate();
  const { user }    = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [connected, setConnected] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: business, isLoading, isError } = useBusiness(id);
  const verify = useVerifyBusiness();

  if (isLoading) {
    return <div className="flex items-center justify-center py-28"><Spinner size={28} className="text-green-700" /></div>;
  }
  if (isError || !business) {
    return <Empty title="Business not found" description="This profile may have been removed."
                  action={<Button variant="ghost" onClick={() => navigate('/directory')}>Back to Directory</Button>} />;
  }

  const isOwner      = user?.id === business.owner_id;
  const canVerifyBiz = user && canVerify(user.role);

  return (
    <>
      <PageHeader
        title=""
        breadcrumb={[{ label: 'Member Directory', href: '/directory' }, { label: business.name }]}
      />

      {/* Hero card */}
      <div className="card overflow-hidden mb-6">
        {/* Cover */}
        <div className="h-[130px]" style={{ background: `linear-gradient(120deg, ${business.tone}, ${business.tone}bb)` }} />

        {/* Body */}
        <div className="px-7 pb-6 flex gap-5 items-end flex-wrap -mt-12">
          {/* Logo */}
          <div
            className="w-[104px] h-[104px] rounded-[18px] border-4 border-white grid place-items-center
                       text-white font-bold text-[38px] shadow flex-none"
            style={{ background: business.tone }}
          >
            {business.initials}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-[240px] pb-1">
            <h1 className="text-[27px] font-bold tracking-tight flex items-center gap-2.5 flex-wrap">
              {business.name}
              {business.verification === 'verified'
                ? <VerifiedBadge />
                : <StatusBadge variant="warn">Pending verification</StatusBadge>
              }
            </h1>
            <p className="text-ink-500 mt-1 text-[15px]">{business.tagline}</p>
            <div className="flex flex-wrap gap-4 mt-2.5 text-[13.5px] text-ink-700">
              <span className="flex items-center gap-1.5"><Briefcase size={14} className="text-green-600" />{business.industry}</span>
              <span className="flex items-center gap-1.5"><MapPin size={14} className="text-green-600" />{business.city}, {business.state?.name}</span>
              <span className="flex items-center gap-1.5"><Clock size={14} className="text-green-600" />Est. {business.established}</span>
              <span className="flex items-center gap-1.5 font-semibold text-brass-700">
                <Star size={14} fill="#C99A3C" className="text-brass-500" />{business.rating.toFixed(1)} ({business.review_count} reviews)
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 flex-wrap pb-1">
            {!isOwner && (
              <Button
                variant={connected ? 'ghost' : 'primary'}
                onClick={() => setConnected(v => !v)}
                icon={<Handshake size={15} />}
              >
                {connected ? 'Connected' : 'Connect'}
              </Button>
            )}
            <Button variant="brass" icon={<Briefcase size={15} />}>Request quote</Button>
            <button
              onClick={() => setSaved(v => !v)}
              className={cn('w-[42px] h-[42px] rounded-sm border grid place-items-center transition-colors',
                saved ? 'bg-brass-100 border-brass-300 text-brass-700' : 'bg-white border-line text-ink-500 hover:border-green-500')}
            >
              <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
            </button>
            {isOwner && (
              <Button variant="ghost" icon={<ChevronRight size={15} />}>Edit profile</Button>
            )}
          </div>
        </div>
      </div>

      {/* Admin verification banner */}
      {canVerifyBiz && business.verification === 'pending' && (
        <div className="flex items-center gap-4 bg-brass-100 border border-brass-300 rounded-DEFAULT p-4 mb-5">
          <AlertCircle size={20} className="text-brass-700 flex-none" />
          <div className="flex-1">
            <div className="font-bold text-[14px] text-brass-700">Pending verification</div>
            <div className="text-[13px] text-brass-600">Review submitted documents and approve or reject this business.</div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="primary" size="sm"
              loading={verify.isPending}
              onClick={() => verify.mutate({ bizId: business.id, action: 'approve' })}
            >
              <CheckCircle2 size={14} /> Approve
            </Button>
            <Button
              variant="ghost" size="sm"
              onClick={() => verify.mutate({ bizId: business.id, action: 'reject' })}
            >
              Reject
            </Button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-0.5 border-b-2 border-line mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-3 text-[14px] font-semibold border-b-2 -mb-0.5 transition-colors whitespace-nowrap',
              tab === t.id
                ? 'text-green-900 border-brass-600'
                : 'text-ink-500 border-transparent hover:text-green-700',
            )}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <TabContent tab={tab} business={business} />
    </>
  );
}
