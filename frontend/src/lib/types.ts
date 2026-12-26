// Hand-written mirrors of the backend Pydantic models (backend/models/*.py). Keep in sync.

export interface Category {
  id: string;
  name: string;
  slug: string;
  code: string;
  description: string;
  image_url: string;
  order: number;
  product_count: number;
}
export type CategoryIn = Omit<Category, "id" | "product_count">;

export interface ProductIn {
  name: string;
  slug: string;
  category_slug: string;
  short_description: string;
  description: string;
  benefits: string[];
  pack_sizes: string[];
  dosage: string;
  composition: string;
  image_url: string;
  featured: boolean;
  published: boolean;
  order: number;
}
export interface Product extends ProductIn {
  id: string;
  created_at: string;
}

export interface LeaderIn {
  name: string;
  title: string;
  bio: string;
  image_url: string;
  order: number;
}
export interface Leader extends LeaderIn {
  id: string;
}

export interface SocialLinks {
  facebook: string;
  instagram: string;
  youtube: string;
  linkedin: string;
  x: string;
}
export interface HeroBanner {
  id: string;
  image_url: string;
  title: string;
  subtitle: string;
}
export interface SiteSettings {
  company_name: string;
  tagline: string;
  address: string;
  phones: string[];
  whatsapp: string;
  email: string;
  website: string;
  map_query: string;
  business_hours: string;
  social: SocialLinks;
  hero_heading: string;
  hero_subheading: string;
  banners: HeroBanner[];
  about_intro: string;
  about_vision: string;
  ga_measurement_id: string;
}

export type EnquiryStatus = "new" | "in_review" | "contacted" | "approved" | "rejected" | "closed";

export interface DealerApplicationIn {
  full_name: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  city: string;
  firm_name: string;
  business_type: string;
  product_category: string;
  message: string;
}
export interface DealerApplication extends DealerApplicationIn {
  id: string;
  status: EnquiryStatus;
  notes: string;
  created_at: string;
  show_on_map: boolean;
  lat: number | null;
  lng: number | null;
}

export interface MapUpdate {
  show_on_map: boolean;
  lat: number | null;
  lng: number | null;
}

export interface DealerLocation {
  id: string;
  firm_name: string;
  business_type: string;
  city: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
}

export interface Draft {
  slug: string;
  name: string;
  short_description: string;
  description: string;
  benefits: string[];
  pack_sizes: string[];
  dosage: string;
  composition: string;
}
export interface ImportJob {
  id: string;
  status: "processing" | "done" | "failed" | "applied";
  filename: string;
  drafts: Draft[];
  unmatched: string[];
  error: string;
}
export interface ApplyResult {
  updated: number;
}

export interface ContactEnquiryIn {
  name: string;
  mobile: string;
  email: string | null;
  subject: string;
  product: string;
  message: string;
}
export interface ContactEnquiry extends ContactEnquiryIn {
  id: string;
  status: EnquiryStatus;
  notes: string;
  created_at: string;
}

export interface StatusUpdate {
  status: EnquiryStatus;
  notes?: string | null;
}

export interface MonthlyPoint {
  month: string;
  dealers: number;
  enquiries: number;
}
export interface CountPoint {
  label: string;
  count: number;
}
export interface Stats {
  products: number;
  categories: number;
  leaders: number;
  dealers_total: number;
  dealers_new: number;
  enquiries_total: number;
  enquiries_new: number;
  monthly: MonthlyPoint[];
  products_by_category: CountPoint[];
  dealers_by_status: CountPoint[];
}

export interface UploadResult {
  url: string;
  path: string;
}

export interface Me {
  user_id: string;
  email: string;
  role: string;
}
export interface UserRow {
  user_id: string;
  email: string;
  role: string;
}
export interface UsersPage {
  roles: string[];
  users: UserRow[];
}
