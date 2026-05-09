-- Add missing foreign keys for menu data joins
ALTER TABLE product_options ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES products(id) ON DELETE CASCADE;
ALTER TABLE product_addons ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES products(id) ON DELETE CASCADE;
ALTER TABLE product_option_choices ADD COLUMN IF NOT EXISTS option_id UUID REFERENCES product_options(id) ON DELETE CASCADE;

-- Also add missing columns for these tables
ALTER TABLE product_options ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE product_options ADD COLUMN IF NOT EXISTS option_type TEXT DEFAULT 'single';
ALTER TABLE product_options ADD COLUMN IF NOT EXISTS is_required BOOLEAN DEFAULT false;
ALTER TABLE product_options ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

ALTER TABLE product_addons ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE product_addons ADD COLUMN IF NOT EXISTS price DECIMAL(10,2) DEFAULT 0.00;
ALTER TABLE product_addons ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

ALTER TABLE product_option_choices ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE product_option_choices ADD COLUMN IF NOT EXISTS price_adjustment DECIMAL(10,2) DEFAULT 0.00;
ALTER TABLE product_option_choices ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;
ALTER TABLE product_option_choices ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Also fix: add store_hours columns that might be missing
ALTER TABLE store_hours ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES stores(id) ON DELETE CASCADE;
ALTER TABLE store_hours ADD COLUMN IF NOT EXISTS day_of_week SMALLINT;
ALTER TABLE store_hours ADD COLUMN IF NOT EXISTS type TEXT;
ALTER TABLE store_hours ADD COLUMN IF NOT EXISTS open_time TIME;
ALTER TABLE store_hours ADD COLUMN IF NOT EXISTS close_time TIME;
ALTER TABLE store_hours ADD COLUMN IF NOT EXISTS is_closed BOOLEAN DEFAULT false;
