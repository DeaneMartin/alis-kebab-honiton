-- =====================================================================
-- Ali's Kebab House — DB fix + seed (idempotent, v2)
-- Paste once into the Supabase SQL editor:
--   https://supabase.com/dashboard/project/tqcdocawizgllwpkycfe/sql/new
-- Safe to run repeatedly. Drops + recreates store_hours because the
-- partial earlier migration left it with the wrong schema.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------
-- stores  (was missing — IF NOT EXISTS keeps re-runs safe)
-- ---------------------------------------------------------------------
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
  online_status TEXT NOT NULL DEFAULT 'open' CHECK (online_status IN ('open','closed','paused')),
  paused_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO stores (name, slug, address_line1, town, county, postcode, phone, latitude, longitude, cuisines, food_hygiene_rating)
VALUES ('Ali''s Kebab House','alis-kebab-house','135A High Street','Honiton','Devon','EX14 1HR','0140443518',50.7994494,-3.1905310,ARRAY['Kebab','Pizza','Burgers'],5)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------
-- admin_users  (was missing)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  auth_id TEXT,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('owner','manager','staff')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- store_hours — drop and recreate cleanly (the partial earlier
-- migration left this with a malformed schema; it's empty so safe).
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS store_hours CASCADE;

CREATE TABLE store_hours (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  type TEXT NOT NULL CHECK (type IN ('collection','delivery')),
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  is_closed BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (store_id, day_of_week, type)
);

INSERT INTO store_hours (store_id, day_of_week, type, open_time, close_time, is_closed)
SELECT s.id, d.dow, d.type, d.open, d.close, false
FROM stores s
CROSS JOIN (VALUES
  (1,'collection','15:45'::time,'23:00'::time),(1,'delivery','15:30'::time,'23:00'::time),
  (2,'collection','15:30'::time,'23:00'::time),(2,'delivery','15:30'::time,'23:00'::time),
  (3,'collection','15:30'::time,'23:00'::time),(3,'delivery','15:30'::time,'23:00'::time),
  (4,'collection','15:30'::time,'23:00'::time),(4,'delivery','15:30'::time,'23:00'::time),
  (5,'collection','15:30'::time,'01:00'::time),(5,'delivery','15:30'::time,'01:00'::time),
  (6,'collection','15:30'::time,'01:00'::time),(6,'delivery','15:30'::time,'01:00'::time),
  (0,'collection','15:30'::time,'23:00'::time),(0,'delivery','15:30'::time,'23:00'::time)
) AS d(dow,type,open,close)
WHERE s.slug='alis-kebab-house';

-- ---------------------------------------------------------------------
-- discounts — add a sample code (idempotent on `code` UNIQUE constraint).
-- The discounts table itself was created by the earlier migration, so we
-- assume its columns exist. If not, this insert is wrapped in a DO block
-- that swallows the failure rather than rolling back the whole script.
-- ---------------------------------------------------------------------
DO $$
BEGIN
  INSERT INTO discounts (store_id, code, description, discount_type, value, min_order_value, max_uses, is_active)
  SELECT id, 'FIRSTORDER', '10% off your first order', 'percentage', 10.00, 5.00, NULL, true
  FROM stores WHERE slug='alis-kebab-house'
  ON CONFLICT (code) DO NOTHING;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'discounts seed skipped: %', SQLERRM;
END$$;

-- ---------------------------------------------------------------------
-- Defensive: ensure orders.order_number gets generated if the app forgets.
-- Wrap in DO so a missing `orders` table doesn't roll back the rest.
-- ---------------------------------------------------------------------
DO $$
BEGIN
  CREATE OR REPLACE FUNCTION ensure_order_number()
  RETURNS TRIGGER AS $body$
  BEGIN
    IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
      NEW.order_number := 'AKH-' || TO_CHAR(NOW(),'YYMMDD') || '-' ||
        LPAD(((SELECT COUNT(*) FROM orders WHERE DATE(created_at)=CURRENT_DATE)+1)::TEXT,4,'0');
    END IF;
    RETURN NEW;
  END;
  $body$ LANGUAGE plpgsql;

  DROP TRIGGER IF EXISTS trg_ensure_order_number ON orders;
  CREATE TRIGGER trg_ensure_order_number BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION ensure_order_number();
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'orders trigger skipped: %', SQLERRM;
END$$;

-- ---------------------------------------------------------------------
-- Force PostgREST to refresh its schema cache.
-- ---------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';

SELECT '✅ Ali''s Kebab — DB fix complete' AS result,
       (SELECT id FROM stores WHERE slug='alis-kebab-house') AS store_id,
       (SELECT COUNT(*) FROM store_hours) AS hours_rows,
       (SELECT COUNT(*) FROM discounts) AS discount_rows;
