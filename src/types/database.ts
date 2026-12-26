export type Language = "en" | "ur";

export type OrderType = "delivery" | "pickup";

export type OrderStatus =
  | "received"
  | "preparing"
  | "out_for_delivery"
  | "ready_for_pickup"
  | "completed"
  | "rejected"
  | "cancelled";

export type AdminRole = "super_admin" | "branch_manager";

export type DiscountType = "percentage" | "fixed";

export interface Branch {
  id: string;
  slug: string;
  name_en: string;
  name_ur: string | null;
  tagline_en: string | null;
  tagline_ur: string | null;
  address_en: string;
  address_ur: string | null;
  landmark_note_en: string | null;
  landmark_note_ur: string | null;
  phone: string;
  whatsapp_phone: string;
  complaint_phone: string | null;
  plus_code: string | null;
  lat: number | null;
  lng: number | null;
  delivery_radius_km: number;
  delivery_fee: number;
  minimum_order: number;
  tax_rate: number;
  opening_time: string;
  closing_time: string;
  offers_delivery: boolean;
  offers_pickup: boolean;
  is_active: boolean;
  placeholder_fields: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_ur: string | null;
  subtitle_en: string | null;
  subtitle_ur: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Variant {
  id: string;
  item_id: string;
  name_en: string;
  name_ur: string | null;
  size_code: string | null;
  sort_order: number;
}

export interface Addon {
  id: string;
  slug: string;
  name_en: string;
  name_ur: string | null;
  default_price: number;
  needs_review?: boolean;
  needs_review_note?: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface BranchAddon extends Addon {
  price: number;
  is_available: boolean;
}

export interface BranchItemVariant extends Variant {
  price: number;
  is_available: boolean;
  is_visible: boolean;
  needs_review?: boolean;
}

export interface MenuItemView {
  id: string;
  category_id: string;
  slug: string;
  name_en: string;
  name_ur: string | null;
  description_en: string | null;
  description_ur: string | null;
  image_url: string | null;
  has_variants: boolean;
  allow_addons: boolean;
  needs_review: boolean;
  needs_review_note: string | null;
  sort_order: number;
  // Branch-resolved pricing:
  single_price: number | null;
  is_available: boolean;
  variants: BranchItemVariant[];
}

export interface DealView {
  id: string;
  slug: string;
  name_en: string;
  name_ur: string | null;
  description_en: string;
  description_ur: string | null;
  note_en: string | null;
  note_ur: string | null;
  image_url: string | null;
  price: number;
  is_global: boolean;
  is_featured: boolean;
  is_available: boolean;
  needs_review: boolean;
  needs_review_note: string | null;
  sort_order: number;
}

export interface BranchMenuPayload {
  branch: Branch;
  allBranches: Branch[];
  categories: Category[];
  items: MenuItemView[];
  addons: BranchAddon[];
  deals: DealView[];
}

export interface CartAddon {
  id: string;
  name_en: string;
  name_ur: string | null;
  price: number;
}

export interface CartItem {
  cartKey: string;
  kind: "item" | "deal";
  itemId?: string;
  variantId?: string;
  dealId?: string;
  title_en: string;
  title_ur: string | null;
  variant_en?: string | null;
  variant_ur?: string | null;
  unitPrice: number;
  addons: CartAddon[];
  notes?: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  id: string;
  order_id: string;
  item_id: string | null;
  variant_id: string | null;
  deal_id: string | null;
  title_snapshot_en: string;
  title_snapshot_ur: string | null;
  variant_snapshot_en: string | null;
  variant_snapshot_ur: string | null;
  addons_snapshot: CartAddon[];
  notes: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  branch_id: string;
  branch?: Partial<Branch>;
  order_type: OrderType;
  status: OrderStatus;
  rejection_reason: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_address: string | null;
  customer_lat?: number | null;
  customer_lng?: number | null;
  notes: string | null;
  subtotal: number;
  discount_code: string | null;
  discount_amount: number;
  delivery_fee: number;
  tax_amount: number;
  total: number;
  payment_method: string;
  payment_status: string;
  whatsapp_notified?: boolean;
  whatsapp_error?: string | null;
  accepted_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItemSnapshot[];
}

export interface UserRoleRecord {
  user_id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  branch_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface DiscountCodeRecord {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  min_order: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  expires_at: string | null;
  branch_id: string | null;
  is_active: boolean;
  created_at: string;
}
