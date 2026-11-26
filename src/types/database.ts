export type OrderStatus =
  | "নতুন অর্ডার"
  | "নিশ্চিত করা হয়েছে"
  | "প্রসেসিং"
  | "পাঠানো হয়েছে"
  | "ডেলিভারি সম্পন্ন"
  | "বাতিল";

export const ORDER_STATUSES: OrderStatus[] = [
  "নতুন অর্ডার",
  "নিশ্চিত করা হয়েছে",
  "প্রসেসিং",
  "পাঠানো হয়েছে",
  "ডেলিভারি সম্পন্ন",
  "বাতিল",
];

export type DeliveryZone = "inside_dhaka" | "outside_dhaka";

export interface Category {
  id: string;
  name_bn: string;
  slug: string;
  description_bn: string | null;
  image_url: string | null;
  image_path: string | null;
  is_active: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Vendor {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  name_bn: string;
  slug: string;
  sku: string | null;
  description_bn: string | null;
  fabric_bn: string | null;
  length_bn: string | null;
  blouse_piece_bn: string | null;
  color_bn: string | null;
  care_bn: string | null;
  regular_price: number;
  discount_price: number | null;
  stock_quantity: number;
  category_id: string | null;
  vendor_id: string | null;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_popular: boolean;
  is_festival: boolean;
  is_active: boolean;
  is_archived: boolean;
  created_at?: string;
  updated_at?: string;
  category?: Category | null;
  vendor?: Vendor | null;
  images?: ProductImage[];
}

export interface Banner {
  id: string;
  placement: "hero" | "promo";
  title_bn: string;
  subtitle_bn: string | null;
  cta_text_bn: string | null;
  cta_link: string | null;
  image_url: string;
  storage_path: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface HomepageSection {
  id: string;
  section_key: string;
  title_bn: string;
  subtitle_bn: string | null;
  content_bn: string | null;
  is_enabled: boolean;
  sort_order: number;
}

export interface StoreSettings {
  id: number;
  store_name_bn: string;
  store_name_en: string;
  tagline_en: string;
  logo_url: string | null;
  logo_path: string | null;
  contact_phone: string;
  contact_email: string;
  contact_address_bn: string;
  facebook_url: string;
  footer_text_bn: string;
  default_delivery_charge: number;
  inside_dhaka_charge: number;
  outside_dhaka_charge: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  vendor_id: string | null;
  product_name_snapshot: string;
  product_slug_snapshot: string | null;
  product_image_snapshot: string | null;
  sku_snapshot: string | null;
  vendor_name_snapshot: string | null;
  vendor_phone_snapshot: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  confirmation_token: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  full_address: string;
  customer_note: string | null;
  payment_method: "COD";
  delivery_zone: DeliveryZone;
  subtotal: number;
  delivery_charge: number;
  total_amount: number;
  status: OrderStatus;
  stock_deducted: boolean;
  internal_note: string | null;
  created_at: string;
  updated_at?: string;
  items?: OrderItem[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name_bn: string;
  unitPrice: number;
  regularPrice: number;
  imageUrl: string;
  stockQuantity: number;
  quantity: number;
}

