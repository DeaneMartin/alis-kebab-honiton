-- Run this in Supabase SQL Editor to create the stores table  
-- https://supabase.com/dashboard/project/tqcdocawizgllwpkycfe/sql/new

CREATE TABLE IF NOT EXISTS stores (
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
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  logo_url TEXT,
  banner_url TEXT,
  favicon_url TEXT,
  cuisines TEXT[] DEFAULT '{}',
  food_hygiene_rating INTEGER,
  food_hygiene_url TEXT,
  min_order_delivery DECIMAL(10,2) NOT NULL DEFAULT 5.00,
  min_order_collection DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 2.00,
  delivery_time_min INTEGER NOT NULL DEFAULT 30,
  collection_time_min INTEGER NOT NULL DEFAULT 15,
  delivery_enabled BOOLEAN NOT NULL DEFAULT true,
  collection_enabled BOOLEAN NOT NULL DEFAULT true,
  cash_payment_enabled BOOLEAN NOT NULL DEFAULT true,
  card_payment_enabled BOOLEAN NOT NULL DEFAULT true,
  preorder_enabled BOOLEAN NOT NULL DEFAULT true,
  online_status TEXT NOT NULL DEFAULT 'open',
  paused_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  auth_id TEXT,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'manager', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
