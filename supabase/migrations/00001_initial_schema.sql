-- ================================================
-- Ali's Kebab House — Initial Database Schema
-- Supabase PostgreSQL Migration
-- ================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ================================================
-- STORE
-- ================================================
CREATE TABLE stores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  town TEXT NOT NULL,
  county TEXT,
  postcode TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'GB',
  phone TEXT NOT NULL,
  email TEXT,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  logo_url TEXT,
  banner_url TEXT,
  favicon_url TEXT,
  cuisines TEXT[] DEFAULT '{}',
  food_hygiene_rating INTEGER,
  food_hygiene_url TEXT,
  min_order_delivery DECIMAL(10, 2) NOT NULL DEFAULT 5.00,
  min_order_collection DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  delivery_charge DECIMAL(10, 2) NOT NULL DEFAULT 2.00,
  delivery_time_min INTEGER NOT NULL DEFAULT 30,
  collection_time_min INTEGER NOT NULL DEFAULT 15,
  delivery_enabled BOOLEAN NOT NULL DEFAULT true,
  collection_enabled BOOLEAN NOT NULL DEFAULT true,
  cash_payment_enabled BOOLEAN NOT NULL DEFAULT true,
  card_payment_enabled BOOLEAN NOT NULL DEFAULT true,
  preorder_enabled BOOLEAN NOT NULL DEFAULT true,
  online_status TEXT NOT NULL DEFAULT 'open' CHECK (online_status IN ('open', 'closed', 'paused')),
  paused_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================
-- STORE HOURS
-- ================================================
CREATE TABLE store_hours (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  type TEXT NOT NULL CHECK (type IN ('collection', 'delivery')),
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  is_closed BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (store_id, day_of_week, type)
);

-- ================================================
-- CATEGORIES
-- ================================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, slug)
);

-- ================================================
-- PRODUCTS
-- ================================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  base_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  is_popular BOOLEAN NOT NULL DEFAULT false,
  is_vegetarian BOOLEAN NOT NULL DEFAULT false,
  is_vegan BOOLEAN NOT NULL DEFAULT false,
  is_gluten_free BOOLEAN NOT NULL DEFAULT false,
  is_spicy BOOLEAN NOT NULL DEFAULT false,
  allergens TEXT[] DEFAULT '{}',
  nutritional_info JSONB,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, slug)
);

-- ================================================
-- PRODUCT VARIANTS (size/portion options)
-- ================================================
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_adjustment DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  is_default BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- ================================================
-- PRODUCT OPTIONS (spice level, sauce choice, etc.)
-- ================================================
CREATE TABLE product_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  option_type TEXT NOT NULL DEFAULT 'single' CHECK (option_type IN ('single', 'multiple')),
  is_required BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE product_option_choices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  option_id UUID NOT NULL REFERENCES product_options(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_adjustment DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- ================================================
-- PRODUCT ADDONS (extras like cheese, sauces)
-- ================================================
CREATE TABLE product_addons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- ================================================
-- CUSTOMERS
-- ================================================
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  auth_id UUID UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  marketing_consent BOOLEAN NOT NULL DEFAULT false,
  birthday DATE,
  favourite_order JSONB,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  total_orders INTEGER NOT NULL DEFAULT 0,
  total_spent DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  last_order_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, email)
);

-- ================================================
-- ADDRESSES
-- ================================================
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home',
  line1 TEXT NOT NULL,
  line2 TEXT,
  town TEXT NOT NULL,
  county TEXT,
  postcode TEXT NOT NULL,
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================
-- ORDERS
-- ================================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id),
  customer_id UUID REFERENCES customers(id),
  order_number TEXT NOT NULL UNIQUE,
  order_type TEXT NOT NULL CHECK (order_type IN ('collection', 'delivery')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'collected', 'out_for_delivery', 'delivered', 'cancelled', 'rejected')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded', 'partial_refund')),
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  delivery_charge DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  discount_code TEXT,
  total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  allergy_notes TEXT,
  special_instructions TEXT,
  collection_time TIMESTAMPTZ,
  delivery_address_id UUID REFERENCES addresses(id),
  delivery_address_snapshot JSONB,
  payment_method TEXT NOT NULL DEFAULT 'card' CHECK (payment_method IN ('card', 'cash', 'wallet')),
  stripe_payment_intent_id TEXT,
  pos_order_id TEXT,
  pos_status TEXT CHECK (pos_status IN ('pending', 'sent', 'failed', 'acknowledged')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  ready_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_orders_store_id ON orders(store_id);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_order_number ON orders(order_number);

-- ================================================
-- ORDER ITEMS
-- ================================================
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL,
  product_name TEXT NOT NULL,
  variant_name TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  special_instructions TEXT
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- ================================================
-- ORDER ITEM OPTIONS
-- ================================================
CREATE TABLE order_item_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  option_name TEXT NOT NULL,
  choice_name TEXT NOT NULL,
  price_adjustment DECIMAL(10, 2) NOT NULL DEFAULT 0.00
);

-- ================================================
-- ORDER ITEM ADDONS
-- ================================================
CREATE TABLE order_item_addons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  addon_name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  quantity INTEGER NOT NULL DEFAULT 1
);

-- ================================================
-- PAYMENTS
-- ================================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'gbp',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded', 'partial_refund')),
  method TEXT NOT NULL,
  stripe_fee DECIMAL(10, 2),
  net_amount DECIMAL(10, 2),
  refunded_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================
-- DISCOUNTS
-- ================================================
CREATE TABLE discounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  value DECIMAL(10, 2) NOT NULL,
  min_order_value DECIMAL(10, 2),
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_discounts_code ON discounts(code);
CREATE INDEX idx_discounts_store_id ON discounts(store_id);

-- ================================================
-- MARKETING CONSENT
-- ================================================
CREATE TABLE marketing_consent (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  email_marketing BOOLEAN NOT NULL DEFAULT false,
  sms_marketing BOOLEAN NOT NULL DEFAULT false,
  push_notifications BOOLEAN NOT NULL DEFAULT false,
  consent_source TEXT NOT NULL DEFAULT 'checkout',
  consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ,
  UNIQUE (customer_id)
);

-- ================================================
-- ADMIN USERS
-- ================================================
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  auth_id UUID NOT NULL UNIQUE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'manager', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ================================================
-- POS INTEGRATIONS
-- ================================================
CREATE TABLE pos_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('square', 'sumup', 'zettle', 'dojo', 'lightspeed', 'eposnow', 'touchbistro', 'clover', 'foodhub', 'custom')),
  api_key_encrypted TEXT,
  api_endpoint TEXT,
  location_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT false,
  settings JSONB DEFAULT '{}',
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, provider)
);

-- ================================================
-- AUDIT LOGS
-- ================================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id),
  admin_user_id UUID REFERENCES admin_users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_store_id ON audit_logs(store_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- ================================================
-- SETTINGS (key-value store for store settings)
-- ================================================
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  setting_key TEXT NOT NULL,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, setting_key)
);

-- ================================================
-- Row Level Security
-- ================================================
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_option_choices ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Public read access for store, menu data
CREATE POLICY "Public can view store" ON stores FOR SELECT USING (true);
CREATE POLICY "Public can view categories" ON categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view products" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view product variants" ON product_variants FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view product options" ON product_options FOR SELECT USING (true);
CREATE POLICY "Public can view product option choices" ON product_option_choices FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view product addons" ON product_addons FOR SELECT USING (is_active = true);
CREATE POLICY "Public can view store hours" ON store_hours FOR SELECT USING (true);

-- Customer: own data only
CREATE POLICY "Customers can view own profile" ON customers FOR SELECT USING (auth_id = auth.uid()::TEXT);
CREATE POLICY "Customers can update own profile" ON customers FOR UPDATE USING (auth_id = auth.uid()::TEXT);
CREATE POLICY "Customers can view own addresses" ON addresses FOR SELECT USING (customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid()::TEXT));
CREATE POLICY "Customers can manage own addresses" ON addresses FOR ALL USING (customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid()::TEXT));
CREATE POLICY "Customers can view own orders" ON orders FOR SELECT USING (customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid()::TEXT));
CREATE POLICY "Customers can create orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Customers can view own order items" ON order_items FOR SELECT USING (order_id IN (SELECT id FROM orders WHERE customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid()::TEXT)));

-- Admin: full access
CREATE POLICY "Admins can manage categories" ON categories FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can manage products" ON products FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can manage variants" ON product_variants FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can manage options" ON product_options FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can manage option choices" ON product_option_choices FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can manage addons" ON product_addons FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can view all orders" ON orders FOR SELECT USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can update orders" ON orders FOR UPDATE USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can view all customers" ON customers FOR SELECT USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can manage discounts" ON discounts FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can manage settings" ON settings FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));
CREATE POLICY "Admins can view audit logs" ON audit_logs FOR SELECT USING (EXISTS (SELECT 1 FROM admin_users WHERE auth_id = auth.uid()::TEXT AND is_active = true));

-- ================================================
-- Functions
-- ================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_stores_updated_at BEFORE UPDATE ON stores FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_admin_users_updated_at BEFORE UPDATE ON admin_users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  today TEXT;
  seq INTEGER;
BEGIN
  today := TO_CHAR(NOW(), 'YYMMDD');
  SELECT COUNT(*) + 1 INTO seq FROM orders WHERE DATE(created_at) = CURRENT_DATE;
  RETURN 'AKH-' || today || '-' || LPAD(seq::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- Insert default store record
-- ================================================
INSERT INTO stores (name, slug, address_line1, town, county, postcode, phone, latitude, longitude, cuisines, food_hygiene_rating)
VALUES (
  'Ali''s Kebab House',
  'alis-kebab-house',
  '135A High Street',
  'Honiton',
  'Devon',
  'EX14 1HR',
  '0140443518',
  50.7994494,
  -3.1905310,
  ARRAY['Kebab', 'Pizza', 'Burgers'],
  5
);

-- Default opening hours
INSERT INTO store_hours (store_id, day_of_week, type, open_time, close_time, is_closed) VALUES
  ((SELECT id FROM stores LIMIT 1), 1, 'collection', '15:45', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 1, 'delivery', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 2, 'collection', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 2, 'delivery', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 3, 'collection', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 3, 'delivery', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 4, 'collection', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 4, 'delivery', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 5, 'collection', '15:30', '01:00', false),
  ((SELECT id FROM stores LIMIT 1), 5, 'delivery', '15:30', '01:00', false),
  ((SELECT id FROM stores LIMIT 1), 6, 'collection', '15:30', '01:00', false),
  ((SELECT id FROM stores LIMIT 1), 6, 'delivery', '15:30', '01:00', false),
  ((SELECT id FROM stores LIMIT 1), 0, 'collection', '15:30', '23:00', false),
  ((SELECT id FROM stores LIMIT 1), 0, 'delivery', '15:30', '23:00', false);
