import type { UserRole, ScopeLevel } from '@/types/database';

export const ROLE_CONFIG: Record<UserRole, { label: string; badge: string; scope: ScopeLevel; tier: number }> = {
  member:         { label: 'Member',                 badge: 'Member',         scope: 'self',     tier: 1 },
  buyer:          { label: 'Buyer',                  badge: 'Buyer',          scope: 'self',     tier: 1 },
  zonal_admin:    { label: 'Zonal Administrator',    badge: 'Zone Admin',     scope: 'zone',     tier: 2 },
  zonal_exec:     { label: 'Zonal Executive',        badge: 'Zone Exec',      scope: 'zone',     tier: 2 },
  state_admin:    { label: 'State Administrator',    badge: 'State Admin',    scope: 'state',    tier: 3 },
  state_exec:     { label: 'State Executive',        badge: 'State Exec',     scope: 'state',    tier: 3 },
  national_admin: { label: 'National Administrator', badge: 'National Admin', scope: 'national', tier: 4 },
  national_exec:  { label: 'National Executive',     badge: 'National Exec',  scope: 'national', tier: 4 },
  super_admin:    { label: 'Super Administrator',    badge: 'Super Admin',    scope: 'national', tier: 5 },
};

export function getRoleConfig(role: UserRole) {
  return ROLE_CONFIG[role];
}

export function getTier(role: UserRole): number {
  return ROLE_CONFIG[role]?.tier ?? 1;
}

export function getScope(role: UserRole): ScopeLevel {
  return ROLE_CONFIG[role]?.scope ?? 'self';
}

export function isAdmin(role: UserRole): boolean {
  return getTier(role) >= 2;
}

export function canPost(role: UserRole): boolean {
  return role === 'buyer' || isAdmin(role);
}

export function canVerify(role: UserRole): boolean {
  return ['state_admin', 'state_exec', 'national_admin', 'national_exec', 'super_admin'].includes(role);
}

export function canViewNational(role: UserRole): boolean {
  return getScope(role) === 'national';
}

export const INDUSTRIES = [
  'Agro-Processing', 'Textiles & Apparel', 'Food & Beverage', 'Furniture & Wood',
  'Metal Fabrication', 'Leather & Footwear', 'Cosmetics & Personal Care',
  'Packaging & Printing', 'Building Materials', 'ICT & Electronics',
  'Plastics & Rubber', 'Chemicals', 'Renewable Energy', 'Pharmaceuticals',
] as const;

export type Industry = typeof INDUSTRIES[number];

export const STATES = [
  { id: 'oyo',    name: 'Oyo State',    zones: [
    { id: 'ibadan',   name: 'Ibadan Zone'   },
    { id: 'ogbomoso', name: 'Ogbomoso Zone' },
    { id: 'oyo',      name: 'Oyo Zone'      },
    { id: 'ibarapa',  name: 'Ibarapa Zone'  },
    { id: 'okeogun',  name: 'Oke-Ogun Zone' },
  ]},
  { id: 'lagos',  name: 'Lagos State',  zones: [
    { id: 'ikeja',    name: 'Ikeja Zone'    },
    { id: 'ikorodu',  name: 'Ikorodu Zone'  },
    { id: 'badagry',  name: 'Badagry Zone'  },
    { id: 'epe',      name: 'Epe Zone'      },
  ]},
  { id: 'kano',   name: 'Kano State',   zones: [
    { id: 'nassarawa',  name: 'Nassarawa Zone'    },
    { id: 'fagge',      name: 'Fagge Zone'        },
  ]},
  { id: 'rivers', name: 'Rivers State', zones: [
    { id: 'phc',  name: 'Port Harcourt Zone' },
    { id: 'obio', name: 'Obio-Akpor Zone'    },
  ]},
  { id: 'kaduna', name: 'Kaduna State', zones: [
    { id: 'kadunanorth', name: 'Kaduna North Zone' },
    { id: 'zaria',       name: 'Zaria Zone'        },
  ]},
] as const;

export function getStateName(id?: string): string {
  return STATES.find(s => s.id === id)?.name ?? id ?? '—';
}

export function getZonesForState(stateId: string) {
  return STATES.find(s => s.id === stateId)?.zones ?? [];
}

export function fmtAmount(n: number): string {
  if (n >= 1_000_000_000) return `₦${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000)     return `₦${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)         return `₦${(n / 1_000).toFixed(0)}K`;
  return `₦${n.toLocaleString()}`;
}

export function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function daysLeft(deadline: string): number {
  return Math.ceil((new Date(deadline).getTime() - Date.now()) / 86_400_000);
}

export function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}
