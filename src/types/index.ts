// ===============================================
// Ali's Kebab House — TypeScript Type Definitions
// ===============================================

// --- Store ---
export interface Store {
  id: string;
  name: string;
  slug: string;
  address_line1: string;
  address_line2: string;
  town: string;
  county: string;
  postcode: string;
  country: string;
  phone: string;
  email: string;
  latitude: number;
  longitude: number;
  logo_url: string;
  banner_url: string;
  favicon_url: string;
  cuisines: string[];
  food_hygiene_rating: number | null;
  food_hygiene_url: string | null;
  min_order_delivery: number;
  min_order_collection: number;
  delivery_charge: number;
  delivery_time_min: number;
  collection_time_min: number;
  delivery_enabled: boolean;
  collection_enabled: boolean;
  cash_payment_enabled: boolean;
  card_payment_enabled: boolean;
  preorder_enabled: boolean;
  online_status: 'open' | 'closed' | 'paused';
  paused_message: string | null;
  created_at: string;
  updated_at: string;
}

// --- Opening Hours ---
export interface StoreHours {
  id: string;
  store_id: string;
  day_of_week: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sunday
  type: 'collection' | 'delivery';
  open_time: string; // HH:mm
  close_time: string; // HH:mm
  is_closed: boolean;
}

export interface DaySchedule {
  day: string;
  type: 'collection' | 'delivery';
  open: string;
  close: string;
  isClosed: boolean;
}

// --- Categories ---
export interface Category {
  id: string;
  store_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoryWithCount extends Category {
  product_count: number;
}

// --- Products ---
export interface Product {
  id: string;
  store_id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  base_price: number;
  is_popular: boolean;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_spicy: boolean;
  allergens: string[];
  nutritional_info: Record<string, string> | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined data (from Supabase queries)
  category?: Category;
  variants?: ProductVariant[];
  options?: (ProductOption & { choices?: ProductOptionChoice[] })[];
  addons?: ProductAddon[];
}

export interface ProductWithCategory extends Product {
  category: Category;
  variants: ProductVariant[];
  options: ProductOption[];
  addons: ProductAddon[];
}

// --- Product Variants (e.g., Small/Large, 7"/12") ---
export interface ProductVariant {
  id: string;
  product_id: string;
  name: string; // e.g., "Small", "Large", "7 inch"
  price_adjustment: number; // additional cost from base
  is_default: boolean;
  sort_order: number;
  is_active: boolean;
}

// --- Product Options (e.g., Spice Level, Sauce Choice) ---
export interface ProductOption {
  id: string;
  product_id: string;
  name: string; // e.g., "Spice Level", "Sauce"
  option_type: 'single' | 'multiple';
  is_required: boolean;
  sort_order: number;
}

export interface ProductOptionChoice {
  id: string;
  option_id: string;
  name: string; // e.g., "Mild", "Hot", "Garlic Mayo"
  price_adjustment: number;
  sort_order: number;
  is_active: boolean;
}

export interface ProductOptionWithChoices extends ProductOption {
  choices: ProductOptionChoice[];
}

// --- Product Addons (extras like Extra Cheese) ---
export interface ProductAddon {
  id: string;
  product_id: string;
  name: string;
  price: number;
  is_active: boolean;
}

// --- Basket ---
export interface BasketItem {
  id: string; // unique basket item ID
  product: Product;
  variant: ProductVariant | null;
  quantity: number;
  selectedOptions: Record<string, string[]>; // option_id -> choice_ids
  selectedAddons: BasketAddon[];
  specialInstructions: string;
  unitPrice: number;
  totalPrice: number;
}

export interface BasketAddon {
  addon: ProductAddon;
  quantity: number;
}

export interface Basket {
  items: BasketItem[];
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  discountAmount: number;
  discountCode: string | null;
  total: number;
}

// --- Orders ---
export type OrderType = 'collection' | 'delivery';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'collected' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'rejected';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partial_refund';

export interface Order {
  id: string;
  store_id: string;
  customer_id: string | null;
  order_number: string;
  order_type: OrderType;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  delivery_charge: number;
  discount_amount: number;
  discount_code: string | null;
  total: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  allergy_notes: string | null;
  special_instructions: string | null;
  collection_time: string | null;
  delivery_address: Address | null;
  payment_method: 'card' | 'cash' | 'wallet';
  stripe_payment_intent_id: string | null;
  pos_order_id: string | null;
  pos_status: 'pending' | 'sent' | 'failed' | 'acknowledged' | null;
  created_at: string;
  updated_at: string;
  confirmed_at: string | null;
  ready_at: string | null;
  completed_at: string | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  variant_name: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  special_instructions: string | null;
}

export interface OrderItemOption {
  id: string;
  order_item_id: string;
  option_name: string;
  choice_name: string;
  price_adjustment: number;
}

export interface OrderWithItems extends Order {
  items: (OrderItem & { options: OrderItemOption[]; addons: OrderItemAddon[] })[];
  customer: Customer | null;
}

export interface OrderItemAddon {
  id: string;
  order_item_id: string;
  addon_name: string;
  price: number;
  quantity: number;
}

// --- Customers ---
export interface Customer {
  id: string;
  store_id: string;
  auth_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  marketing_consent: boolean;
  birthday: string | null;
  favourite_order: Record<string, unknown> | null;
  tags: string[];
  notes: string | null;
  total_orders: number;
  total_spent: number;
  last_order_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  customer_id: string;
  label: string;
  line1: string;
  line2: string | null;
  town: string;
  county: string | null;
  postcode: string;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
}

// --- Payments ---
export interface Payment {
  id: string;
  order_id: string;
  stripe_payment_intent_id: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: string;
  stripe_fee: number | null;
  net_amount: number | null;
  refunded_amount: number;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

// --- Discounts ---
export interface Discount {
  id: string;
  store_id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  value: number;
  min_order_value: number | null;
  max_uses: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

// --- Marketing Consent ---
export interface MarketingConsent {
  id: string;
  customer_id: string;
  email_marketing: boolean;
  sms_marketing: boolean;
  push_notifications: boolean;
  consent_source: string;
  consented_at: string;
  withdrawn_at: string | null;
}

// --- Admin Users ---
export type AdminRole = 'owner' | 'manager' | 'staff';

export interface AdminUser {
  id: string;
  store_id: string;
  auth_id: string;
  email: string;
  name: string;
  role: AdminRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

// --- POS Integration ---
export type POSProvider = 'square' | 'sumup' | 'zettle' | 'dojo' | 'lightspeed' | 'eposnow' | 'touchbistro' | 'clover' | 'foodhub' | 'custom';

export interface POSIntegration {
  id: string;
  store_id: string;
  provider: POSProvider;
  api_key_encrypted: string | null;
  api_endpoint: string | null;
  location_id: string | null;
  is_active: boolean;
  settings: Record<string, unknown>;
  last_sync_at: string | null;
  created_at: string;
  updated_at: string;
}

// --- Audit Log ---
export interface AuditLog {
  id: string;
  store_id: string;
  admin_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

// --- Settings ---
export interface StoreSettings {
  id: string;
  store_id: string;
  setting_key: string;
  setting_value: string;
  updated_at: string;
}

// --- Analytics ---
export interface DashboardStats {
  todayOrders: number;
  todayRevenue: number;
  weekOrders: number;
  weekRevenue: number;
  avgOrderValue: number;
  popularProducts: { name: string; count: number }[];
  ordersByDay: { date: string; count: number; revenue: number }[];
  orderTypeSplit: { collection: number; delivery: number };
  repeatCustomerRate: number;
}

// --- API Response wrappers ---
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// --- Stripe ---
export interface CheckoutSessionRequest {
  items: BasketItem[];
  orderType: OrderType;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  deliveryAddress?: Omit<Address, 'id' | 'customer_id' | 'created_at'>;
  discountCode?: string;
  allergyNotes?: string;
  specialInstructions?: string;
  collectionTime?: string;
  paymentMethod: 'card' | 'cash';
  marketingConsent: boolean;
}
