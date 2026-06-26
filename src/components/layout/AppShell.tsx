import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getTier, getScope, STATES } from '@/lib/rbac';
import { cn } from '@/lib/utils';
import {
  LayoutGrid, Users, Target, Briefcase, ShoppingCart, Network,
  Megaphone, Calendar, Globe, Building2, BarChart3, Settings,
  LogOut, Bell, ChevronDown, MapPin, Layers, Search,
} from 'lucide-react';

interface NavItem {
  to:    string;
  icon:  React.ReactNode;
  label: string;
  count?: number;
}

function SidebarLink({ to, icon, label, count }: NavItem) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        'flex items-center gap-2.5 px-3 py-[9px] rounded-[9px] text-[14px] font-medium transition-all duration-150',
        'text-[#C3D7CD] hover:bg-white/[.06] hover:text-white relative',
        isActive && 'bg-brass-500/20 text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:bg-brass-500 before:rounded-r',
      )}
    >
      <span className="w-[18px] h-[18px] flex-none opacity-85">{icon}</span>
      <span className="flex-1">{label}</span>
      {count !== undefined && (
        <span className="text-[11px] font-bold bg-white/10 px-[7px] py-px rounded-full">{count}</span>
      )}
    </NavLink>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, tenant, scopeLabel, setTenant, signOut } = useAuth();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifs, setShowNotifs]   = useState(false);

  if (!user) return null;

  const tier  = getTier(user.role);
  const scope = getScope(user.role);

  const nav: NavItem[] = [
    { to: '/dashboard',    icon: <LayoutGrid size={18} />,  label: 'Dashboard' },
    { to: '/directory',    icon: <Users size={18} />,       label: 'Member Directory' },
    { to: '/opportunities',icon: <Target size={18} />,      label: 'Opportunities' },
    { to: '/rfq',          icon: <Briefcase size={18} />,   label: 'RFQ Centre' },
    { to: '/mipe',         icon: <ShoppingCart size={18} />,label: 'MIPE Exchange' },
    { to: '/network',      icon: <Network size={18} />,     label: 'Networking' },
  ];
  const assoc: NavItem[] = [
    { to: '/info',   icon: <Megaphone size={18} />, label: 'Information Centre' },
    { to: '/events', icon: <Calendar size={18} />,  label: 'Events & Training' },
  ];
  const admin: NavItem[] = [];
  if (tier >= 2) {
    if (scope === 'zone')     admin.push({ to: '/admin/zone',     icon: <MapPin size={18} />,   label: 'Zone Management' });
    if (scope === 'state')    admin.push({ to: '/admin/state',    icon: <Layers size={18} />,   label: 'State Management' });
    if (scope === 'national') admin.push({ to: '/admin/national', icon: <Globe size={18} />,    label: 'National Console' });
    if (scope === 'national') admin.push({ to: '/admin/chapters', icon: <Building2 size={18} />,label: 'State Chapters' });
    admin.push({ to: '/analytics', icon: <BarChart3 size={18} />, label: 'Analytics' });
  }
  if (tier >= 5) admin.push({ to: '/admin/config', icon: <Settings size={18} />, label: 'Platform Config' });

  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  // Tenant switcher
  const tenantEl = scope === 'national'
    ? (
      <select
        value={tenant.stateId}
        onChange={e => setTenant({ stateId: e.target.value, zoneId: null })}
        className="w-full bg-white/[.06] text-white border border-white/[.14] rounded-[9px] px-2.5 py-2 text-[13px] font-medium"
      >
        <option value="all">All States (National)</option>
        {STATES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    )
    : scope === 'state'
    ? (
      <select
        value={tenant.zoneId ?? ''}
        onChange={e => setTenant({ stateId: user.stateId!, zoneId: e.target.value || null })}
        className="w-full bg-white/[.06] text-white border border-white/[.14] rounded-[9px] px-2.5 py-2 text-[13px] font-medium"
      >
        <option value="">All zones</option>
        {STATES.find(s => s.id === user.stateId)?.zones.map(z => (
          <option key={z.id} value={z.id}>{z.name}</option>
        ))}
      </select>
    )
    : <div className="text-[13px] font-semibold text-white px-1">{scopeLabel}</div>;

  const mobileNav = [
    { to: '/dashboard',  icon: <LayoutGrid size={21} />,   label: 'Home' },
    { to: '/directory',  icon: <Users size={21} />,         label: 'Directory' },
    { to: '/mipe',       icon: <ShoppingCart size={21} />,  label: 'MIPE' },
    { to: '/rfq',        icon: <Briefcase size={21} />,     label: 'RFQ' },
    { to: '/info',       icon: <Bell size={21} />,           label: 'Updates' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* ── Sidebar ── */}
      <aside className="w-[264px] bg-green-950 flex flex-col sticky top-0 h-screen overflow-hidden hidden lg:flex flex-shrink-0">
        {/* Brand */}
        <div className="px-[18px] py-5 border-b border-white/[.08] flex items-center gap-3">
          <div className="w-[38px] h-[38px] rounded-[10px] bg-gradient-to-br from-brass-500 to-brass-700 grid place-items-center flex-none shadow-md">
            <Building2 size={22} className="text-[#231a06]" />
          </div>
          <div className="font-bold text-[17px] text-white leading-tight">
            NASSI <span className="text-brass-300">Connect+</span>
          </div>
        </div>

        {/* Tenant switcher */}
        <div className="px-[18px] py-3 border-b border-white/[.08]">
          <div className="text-[10px] tracking-[.12em] uppercase text-[#7FA597] mb-1.5">Active Chapter Scope</div>
          {tenantEl}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
          <div className="text-[10px] tracking-[.13em] uppercase text-[#6E9486] px-3 py-1.5 mt-2">Workspace</div>
          {nav.map(n => <SidebarLink key={n.to} {...n} />)}
          <div className="text-[10px] tracking-[.13em] uppercase text-[#6E9486] px-3 py-1.5 mt-3.5">Association</div>
          {assoc.map(n => <SidebarLink key={n.to} {...n} />)}
          {admin.length > 0 && (
            <>
              <div className="text-[10px] tracking-[.13em] uppercase text-[#6E9486] px-3 py-1.5 mt-3.5">Administration</div>
              {admin.map(n => <SidebarLink key={n.to} {...n} />)}
            </>
          )}
        </nav>

        {/* Sign out */}
        <div className="px-2.5 pb-4 pt-2 border-t border-white/[.08]">
          <button
            onClick={() => signOut().then(() => navigate('/login'))}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-[9px] text-[14px] font-medium text-[#C3D7CD] hover:bg-white/[.06] w-full"
          >
            <LogOut size={18} className="opacity-85" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-paper/90 backdrop-blur border-b border-line flex items-center gap-3.5 px-6 sticky top-0 z-30">
          <div className="flex-1 max-w-[440px] relative hidden sm:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              placeholder="Search members, RFQs, opportunities…"
              className="w-full border border-line rounded-[10px] pl-9 pr-3 py-2 text-[14px] bg-white focus:outline-none focus:border-green-600"
              onKeyDown={e => e.key === 'Enter' && navigate(`/directory?q=${(e.target as HTMLInputElement).value}`)}
            />
          </div>
          <div className="flex-1" />

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(v => !v)}
              className="w-10 h-10 rounded-[10px] grid place-items-center text-ink-700 hover:bg-green-50 relative"
            >
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-brass-600 rounded-full border-2 border-paper" />
            </button>
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(v => !v)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-[11px] border border-line bg-white hover:border-green-500"
            >
              <div className="w-[30px] h-[30px] rounded-[8px] bg-green-800 text-white grid place-items-center font-bold text-[13px]">
                {initials}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-[13px] font-semibold leading-tight">{user.name.split(' ')[0]} {user.name.split(' ')[1] ?? ''}</div>
                <div className="text-[11px] text-ink-500 leading-tight">{user.role.replace(/_/g, ' ')}</div>
              </div>
              <ChevronDown size={14} className="text-ink-500" />
            </button>
            {showProfile && (
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-line rounded-DEFAULT shadow-lg z-50 py-1">
                <div className="px-4 py-3 border-b border-line-2">
                  <div className="font-semibold text-[14px]">{user.name}</div>
                  <div className="text-[12px] text-ink-500">{user.email}</div>
                </div>
                {user.bizId && (
                  <button onClick={() => { navigate(`/business/${user.bizId}`); setShowProfile(false); }}
                    className="flex items-center gap-2 w-full px-4 py-2.5 text-[13px] hover:bg-green-50 font-medium">
                    <Building2 size={15} /> My Business Profile
                  </button>
                )}
                <button onClick={() => { navigate('/dashboard'); setShowProfile(false); }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-[13px] hover:bg-green-50 font-medium">
                  <LayoutGrid size={15} /> Dashboard
                </button>
                <button onClick={() => signOut().then(() => navigate('/login'))}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-[13px] hover:bg-green-50 font-medium text-red-600">
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 md:p-8 pb-24 lg:pb-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-line z-40 flex pb-safe">
          {mobileNav.map(n => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) => cn(
                'flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold',
                isActive ? 'text-green-900' : 'text-ink-500',
              )}
            >
              {n.icon}
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
