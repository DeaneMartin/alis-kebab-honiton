-- Mark top-selling products as popular for homepage
UPDATE products SET is_popular = true WHERE name IN (
  'Chicken Doner Kebab',
  'Mixed Kebab',
  'Mixed Grill Platter',
  'Doner Wrap',
  'Beef Burger',
  'Cheeseburger',
  'Pepperoni Pizza',
  '1/4 Peri Peri Chicken'
);
