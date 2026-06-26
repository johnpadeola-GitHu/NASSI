// Auto-generated from supabase/migrations — keep in sync with schema

export type UserRole =
  | 'member' | 'buyer'
  | 'zonal_admin' | 'zonal_exec'
  | 'state_admin' | 'state_exec'
  | 'national_admin' | 'national_exec'
  | 'super_admin';

export type ScopeLevel = 'self' | 'zone' | 'state' | 'national';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type RfqStatus = 'open' | 'closing_soon' | 'awarded' | 'cancelled' | 'draft';
export type QuoteStatus = 'pending' | 'shortlisted' | 'awarded' | 'declined';
export type BuyerType = 'government' | 'institution' | 'private' | 'ngo';
export type ListingType = 'procurement' | 'catalogue';
export type ListingStatus = 'draft' | 'pending_review' | 'open' | 'closing_soon' | 'closed' | 'awarded';
export type OfferStatus = 'new' | 'under_review' | 'shortlisted' | 'matched' | 'declined';

export interface Profile {
  id: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  scope: ScopeLevel;
  state_id?: string;
  zone_id?: string;
  biz_id?: string;
  created_at: string;
  updated_at: string;
}

export interface State {
  id: string;
  name: string;
}

export interface Zone {
  id: string;
  state_id: string;
  name: string;
}

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  tagline?: string;
  industry: string;
  rc_number?: string;
  state_id: string;
  zone_id: string;
  city?: string;
  phone?: string;
  email?: string;
  website?: string;
  established?: number;
  staff_count?: number;
  products: string[];
  services: string[];
  certs: string[];
  verification: VerificationStatus;
  verified_at?: string;
  featured: boolean;
  rating: number;
  review_count: number;
  connection_count: number;
  orders_count: number;
  initials: string;
  tone: string;
  created_at: string;
  updated_at: string;
  // joined
  state?: State;
  zone?: Zone;
}

export interface RFQ {
  id: string;
  ref_code: string;
  posted_by: string;
  title: string;
  buyer_name: string;
  buyer_type: BuyerType;
  industry: string;
  state_id: string;
  scope: string;
  qty?: string;
  delivery?: string;
  budget_display?: string;
  budget_min?: number;
  budget_max?: number;
  deadline: string;
  status: RfqStatus;
  requirements: string[];
  required_docs: string[];
  contact_name?: string;
  contact_title?: string;
  contact_phone?: string;
  contact_email?: string;
  awarded_to?: string;
  awarded_at?: string;
  awarded_amount?: number;
  created_at: string;
  updated_at: string;
  // joined
  rfq_quotes?: RfqQuote[];
  state?: State;
}

export interface RfqQuote {
  id: string;
  rfq_id: string;
  biz_id: string;
  submitted_by: string;
  amount: number;
  lead_time: string;
  validity: string;
  notes?: string;
  status: QuoteStatus;
  shortlisted_at?: string;
  awarded_at?: string;
  created_at: string;
  // joined
  businesses?: Pick<Business, 'name' | 'verification' | 'tone' | 'initials' | 'city'>;
}

export interface MipeListing {
  id: string;
  ref_code: string;
  listing_type: ListingType;
  posted_by: string;
  biz_id?: string;
  title: string;
  product: string;
  industry: string;
  state_id: string;
  spec: string;
  status: ListingStatus;
  verified: boolean;
  // procurement
  buyer_name?: string;
  buyer_type?: BuyerType;
  qty?: string;
  unit?: string;
  budget_display?: string;
  budget_min?: number;
  budget_max?: number;
  deadline?: string;
  requirements: string[];
  // catalogue
  seller_name?: string;
  price_per_unit?: number;
  total_value?: number;
  min_order?: string;
  delivery_zones: string[];
  certs: string[];
  created_at: string;
  // joined
  mipe_offers?: MipeOffer[];
}

export interface MipeOffer {
  id: string;
  listing_id: string;
  biz_id: string;
  submitted_by: string;
  price: number;
  lead_time: string;
  validity?: string;
  notes?: string;
  status: OfferStatus;
  created_at: string;
  businesses?: Pick<Business, 'name' | 'verification' | 'tone' | 'initials'>;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  scope: ScopeLevel;
  stateId?: string;
  zoneId?: string;
  bizId?: string;
}
