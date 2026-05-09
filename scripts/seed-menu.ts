/**
 * Seed script for Ali's Kebab House menu
 * Run with: npx tsx scripts/seed-menu.ts
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL
 * set in .env.local
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface SeedCategory {
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
}

interface SeedVariant {
  name: string;
  price_adjustment: number;
  is_default: boolean;
  sort_order: number;
}

interface SeedOption {
  name: string;
  option_type: 'single' | 'multiple';
  is_required: boolean;
  choices: { name: string; price_adjustment: number }[];
}

interface SeedAddon {
  name: string;
  price: number;
}

interface SeedProduct {
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  is_popular: boolean;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_spicy: boolean;
  allergens: string[];
  sort_order: number;
  variants: SeedVariant[];
  options: SeedOption[];
  addons: SeedAddon[];
}

interface SeedData {
  category: SeedCategory;
  products: SeedProduct[];
}

export const menuData: SeedData[] = [
  // =====================================================
  // KEBABS
  // =====================================================
  {
    category: {
      name: 'Kebabs',
      slug: 'kebabs',
      description: 'Freshly grilled kebabs served in warm pitta with crisp salad and your choice of sauce',
      sort_order: 1,
    },
    products: [
      {
        name: 'Doner Kebab',
        slug: 'doner-kebab',
        description: 'Classic doner meat with fresh salad and pitta bread. Served with your choice of sauce.',
        base_price: 6.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 1,
        variants: [
          { name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 2.00, is_default: false, sort_order: 2 },
        ],
        options: [
          {
            name: 'Salad',
            option_type: 'multiple',
            is_required: false,
            choices: [
              { name: 'Lettuce', price_adjustment: 0 },
              { name: 'Tomato', price_adjustment: 0 },
              { name: 'Onion', price_adjustment: 0 },
              { name: 'Cucumber', price_adjustment: 0 },
              { name: 'Red Cabbage', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Extra Meat', price: 2.50 },
          { name: 'Extra Cheese', price: 1.00 },
          { name: 'Jalapeños', price: 0.50 },
        ],
      },
      {
        name: 'Chicken Doner Kebab',
        slug: 'chicken-doner-kebab',
        description: 'Tender chicken doner meat with fresh salad and warm pitta bread.',
        base_price: 6.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 2,
        variants: [
          { name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 2.00, is_default: false, sort_order: 2 },
        ],
        options: [
          {
            name: 'Salad',
            option_type: 'multiple',
            is_required: false,
            choices: [
              { name: 'Lettuce', price_adjustment: 0 },
              { name: 'Tomato', price_adjustment: 0 },
              { name: 'Onion', price_adjustment: 0 },
              { name: 'Cucumber', price_adjustment: 0 },
              { name: 'Red Cabbage', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Extra Meat', price: 2.50 },
          { name: 'Extra Cheese', price: 1.00 },
          { name: 'Jalapeños', price: 0.50 },
        ],
      },
      {
        name: 'Lamb Shish Kebab',
        slug: 'lamb-shish-kebab',
        description: 'Marinated cubes of lamb, chargrilled and served with salad and pitta bread.',
        base_price: 8.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten'],
        sort_order: 3,
        variants: [
          { name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 2.50, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Extra Meat', price: 3.50 },
          { name: 'Extra Cheese', price: 1.00 },
        ],
      },
      {
        name: 'Chicken Shish Kebab',
        slug: 'chicken-shish-kebab',
        description: 'Marinated chicken breast pieces, chargrilled and served with salad and pitta bread.',
        base_price: 7.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten'],
        sort_order: 4,
        variants: [
          { name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 2.50, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Extra Meat', price: 3.00 },
          { name: 'Extra Cheese', price: 1.00 },
        ],
      },
      {
        name: 'Kofta Kebab',
        slug: 'kofta-kebab',
        description: 'Seasoned minced lamb kofta, chargrilled and served with salad and pitta bread.',
        base_price: 7.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: true,
        allergens: ['Gluten'],
        sort_order: 5,
        variants: [
          { name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 2.50, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Extra Meat', price: 3.00 },
          { name: 'Extra Cheese', price: 1.00 },
        ],
      },
      {
        name: 'Mixed Kebab',
        slug: 'mixed-kebab',
        description: 'A generous mix of doner meat, chicken shish, and lamb shish with salad and pitta.',
        base_price: 9.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 6,
        variants: [
          { name: 'Small', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 3.00, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Extra Meat', price: 3.50 },
          { name: 'Extra Cheese', price: 1.00 },
        ],
      },
      {
        name: 'Falafel Kebab',
        slug: 'falafel-kebab',
        description: 'Homemade falafel with hummus, fresh salad, and warm pitta bread. A vegetarian favourite.',
        base_price: 6.00,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Sesame'],
        sort_order: 7,
        variants: [
          { name: 'Regular', price_adjustment: 0, is_default: true, sort_order: 1 },
        ],
        options: [],
        addons: [
          { name: 'Extra Falafel', price: 2.00 },
          { name: 'Hummus', price: 1.00 },
        ],
      },
    ],
  },

  // =====================================================
  // COMBINATION KEBABS
  // =====================================================
  {
    category: {
      name: 'Combination Kebabs',
      slug: 'combination-kebabs',
      description: 'Our biggest, most loaded kebab platters — perfect for sharing or when you\'re properly hungry',
      sort_order: 2,
    },
    products: [
      {
        name: 'Doner & Shish Combo',
        slug: 'doner-shish-combo',
        description: 'Doner meat plus your choice of lamb or chicken shish. Served with double salad and pitta.',
        base_price: 10.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 1,
        variants: [],
        options: [
          {
            name: 'Shish Choice',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Lamb Shish', price_adjustment: 0 },
              { name: 'Chicken Shish', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Extra Meat', price: 3.50 },
          { name: 'Chips', price: 2.50 },
        ],
      },
      {
        name: 'Mixed Grill Platter',
        slug: 'mixed-grill-platter',
        description: 'The ultimate kebab experience — doner, lamb shish, chicken shish, and kofta kebab. Served with double pitta, salad, and chips.',
        base_price: 14.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 2,
        variants: [],
        options: [],
        addons: [
          { name: 'Extra Pitta', price: 0.80 },
          { name: 'Garlic Bread', price: 2.50 },
        ],
      },
      {
        name: 'Family Kebab Platter',
        slug: 'family-kebab-platter',
        description: 'Feeds 3-4 people. A massive platter of doner, chicken shish, lamb shish, kofta, 4 pittas, large salad, and large chips.',
        base_price: 26.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 3,
        variants: [],
        options: [],
        addons: [
          { name: 'Extra Pitta', price: 0.80 },
          { name: 'Bottle of Drink', price: 1.50 },
        ],
      },
      {
        name: 'Kebab Box Meal',
        slug: 'kebab-box-meal',
        description: 'Your choice of kebab meat served on a bed of chips with salad, sauce, and a can of drink.',
        base_price: 9.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 4,
        variants: [],
        options: [
          {
            name: 'Meat Choice',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Doner Meat', price_adjustment: 0 },
              { name: 'Chicken Doner', price_adjustment: 0 },
              { name: 'Lamb Shish', price_adjustment: 2.00 },
              { name: 'Chicken Shish', price_adjustment: 1.50 },
              { name: 'Mixed', price_adjustment: 3.00 },
            ],
          },
          {
            name: 'Drink Choice',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Coca-Cola', price_adjustment: 0 },
              { name: 'Diet Coke', price_adjustment: 0 },
              { name: 'Fanta', price_adjustment: 0 },
              { name: 'Sprite', price_adjustment: 0 },
              { name: 'Water', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Extra Sauce', price: 0.50 },
        ],
      },
    ],
  },

  // =====================================================
  // WRAPS
  // =====================================================
  {
    category: {
      name: 'Wraps',
      slug: 'wraps',
      description: 'All the kebab goodness, wrapped up tight. Easy to eat, hard to beat.',
      sort_order: 3,
    },
    products: [
      {
        name: 'Doner Wrap',
        slug: 'doner-wrap',
        description: 'Doner meat with fresh salad and sauce, wrapped in a toasted tortilla.',
        base_price: 7.00,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 1,
        variants: [],
        options: [],
        addons: [
          { name: 'Extra Meat', price: 2.50 },
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal (+ Chips + Drink)', price: 3.50 },
        ],
      },
      {
        name: 'Chicken Wrap',
        slug: 'chicken-wrap',
        description: 'Chicken doner or chicken shish with fresh salad and sauce in a toasted tortilla.',
        base_price: 7.00,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 2,
        variants: [],
        options: [
          {
            name: 'Chicken Type',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Chicken Doner', price_adjustment: 0 },
              { name: 'Chicken Shish', price_adjustment: 1.00 },
            ],
          },
        ],
        addons: [
          { name: 'Extra Meat', price: 2.50 },
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal', price: 3.50 },
        ],
      },
      {
        name: 'Kofta Wrap',
        slug: 'kofta-wrap',
        description: 'Spiced lamb kofta with salad and sauce, wrapped in a toasted tortilla. Big flavour.',
        base_price: 7.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: true,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 3,
        variants: [],
        options: [],
        addons: [
          { name: 'Extra Kofta', price: 3.00 },
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal', price: 3.50 },
        ],
      },
      {
        name: 'Falafel Wrap',
        slug: 'falafel-wrap',
        description: 'Homemade falafel with hummus, fresh salad, and pickles in a toasted tortilla.',
        base_price: 6.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Sesame'],
        sort_order: 4,
        variants: [],
        options: [],
        addons: [
          { name: 'Hummus', price: 1.00 },
          { name: 'Chips', price: 2.50 },
        ],
      },
      {
        name: 'Mixed Grill Wrap',
        slug: 'mixed-grill-wrap',
        description: 'A loaded wrap with doner, chicken shish, and lamb shish. For serious appetites.',
        base_price: 9.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 5,
        variants: [],
        options: [],
        addons: [
          { name: 'Extra Meat', price: 3.00 },
          { name: 'Make it a Meal', price: 3.50 },
        ],
      },
    ],
  },

  // =====================================================
  // BURGERS
  // =====================================================
  {
    category: {
      name: 'Burgers',
      slug: 'burgers',
      description: 'Proper burgers made with quality beef and chicken. Served in a toasted bun with fresh toppings.',
      sort_order: 4,
    },
    products: [
      {
        name: 'Beef Burger',
        slug: 'beef-burger',
        description: 'Quarter-pounder beef patty with lettuce, tomato, onion, and burger sauce in a toasted bun.',
        base_price: 4.00,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 1,
        variants: [
          { name: 'Single', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Double', price_adjustment: 2.50, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Cheese', price: 0.80 },
          { name: 'Bacon', price: 1.50 },
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal (+ Chips + Drink)', price: 3.50 },
        ],
      },
      {
        name: 'Cheeseburger',
        slug: 'cheeseburger',
        description: 'Quarter-pounder beef patty with melted cheese, lettuce, tomato, onion, and burger sauce.',
        base_price: 4.80,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 2,
        variants: [
          { name: 'Single', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Double', price_adjustment: 2.50, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Bacon', price: 1.50 },
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal', price: 3.50 },
        ],
      },
      {
        name: 'Chicken Burger',
        slug: 'chicken-burger',
        description: 'Crispy breaded chicken fillet with lettuce, mayo, and tomato in a toasted bun.',
        base_price: 4.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 3,
        variants: [
          { name: 'Single', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Double', price_adjustment: 3.00, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Cheese', price: 0.80 },
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal', price: 3.50 },
        ],
      },
      {
        name: 'Spicy Chicken Burger',
        slug: 'spicy-chicken-burger',
        description: 'Spicy breaded chicken fillet with lettuce, chilli mayo, and jalapeños in a toasted bun. Hot stuff.',
        base_price: 4.80,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: true,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 4,
        variants: [],
        options: [],
        addons: [
          { name: 'Cheese', price: 0.80 },
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal', price: 3.50 },
        ],
      },
      {
        name: 'Veggie Burger',
        slug: 'veggie-burger',
        description: 'Vegetable patty with lettuce, tomato, onion, and mayo in a toasted bun.',
        base_price: 4.00,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 5,
        variants: [],
        options: [],
        addons: [
          { name: 'Cheese', price: 0.80 },
          { name: 'Chips', price: 2.50 },
        ],
      },
    ],
  },

  // =====================================================
  // PIZZAS
  // =====================================================
  {
    category: {
      name: 'Pizzas',
      slug: 'pizzas',
      description: 'Hand-stretched pizzas loaded with toppings. Available in 7", 10", and 12" sizes.',
      sort_order: 5,
    },
    products: [
      {
        name: 'Margherita Pizza',
        slug: 'margherita-pizza',
        description: 'Classic tomato base with mozzarella cheese and fresh basil.',
        base_price: 5.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 1,
        variants: [
          { name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 },
          { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 },
        ],
        options: [],
        addons: [
          { name: 'Pepperoni', price: 1.50 },
          { name: 'Mushrooms', price: 1.00 },
          { name: 'Onions', price: 1.00 },
          { name: 'Sweetcorn', price: 1.00 },
          { name: 'Jalapeños', price: 1.00 },
        ],
      },
      {
        name: 'Pepperoni Pizza',
        slug: 'pepperoni-pizza',
        description: 'Loaded with pepperoni on a tomato and mozzarella base. The classic crowd-pleaser.',
        base_price: 6.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 2,
        variants: [
          { name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 },
          { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 },
        ],
        options: [],
        addons: [
          { name: 'Extra Pepperoni', price: 1.50 },
          { name: 'Mushrooms', price: 1.00 },
          { name: 'Jalapeños', price: 1.00 },
        ],
      },
      {
        name: 'Hawaiian Pizza',
        slug: 'hawaiian-pizza',
        description: 'Ham and pineapple on a tomato and mozzarella base. Sweet meets savoury.',
        base_price: 6.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 3,
        variants: [
          { name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 },
          { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 },
        ],
        options: [],
        addons: [
          { name: 'Extra Ham', price: 1.50 },
        ],
      },
      {
        name: 'Meat Feast Pizza',
        slug: 'meat-feast-pizza',
        description: 'Pepperoni, ham, spicy beef, and chicken on a tomato and mozzarella base. For meat lovers.',
        base_price: 8.00,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 4,
        variants: [
          { name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: '10 inch', price_adjustment: 3.50, is_default: false, sort_order: 2 },
          { name: '12 inch', price_adjustment: 6.00, is_default: false, sort_order: 3 },
        ],
        options: [],
        addons: [
          { name: 'Extra Pepperoni', price: 1.50 },
        ],
      },
      {
        name: 'Vegetarian Pizza',
        slug: 'vegetarian-pizza',
        description: 'Mushrooms, peppers, onions, sweetcorn, and olives on a tomato and mozzarella base.',
        base_price: 6.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 5,
        variants: [
          { name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: '10 inch', price_adjustment: 3.00, is_default: false, sort_order: 2 },
          { name: '12 inch', price_adjustment: 5.00, is_default: false, sort_order: 3 },
        ],
        options: [],
        addons: [
          { name: 'Jalapeños', price: 1.00 },
        ],
      },
      {
        name: 'Doner Kebab Pizza',
        slug: 'doner-kebab-pizza',
        description: 'Doner meat on a tomato and mozzarella base — it shouldn\'t work, but it really does.',
        base_price: 7.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 6,
        variants: [
          { name: '7 inch', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: '10 inch', price_adjustment: 3.50, is_default: false, sort_order: 2 },
          { name: '12 inch', price_adjustment: 6.00, is_default: false, sort_order: 3 },
        ],
        options: [],
        addons: [
          { name: 'Jalapeños', price: 1.00 },
          { name: 'Garlic Sauce Drizzle', price: 0.50 },
        ],
      },
    ],
  },

  // =====================================================
  // PERI PERI
  // =====================================================
  {
    category: {
      name: 'Peri Peri',
      slug: 'peri-peri',
      description: 'Flame-grilled peri peri chicken with your choice of spice level. Marinated for 24 hours.',
      sort_order: 6,
    },
    products: [
      {
        name: '1/4 Peri Peri Chicken',
        slug: 'quarter-peri-peri-chicken',
        description: 'A quarter chicken marinated in our signature peri peri sauce and flame-grilled.',
        base_price: 5.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: true,
        allergens: [],
        sort_order: 1,
        variants: [],
        options: [
          {
            name: 'Spice Level',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Lemon & Herb (Mild)', price_adjustment: 0 },
              { name: 'Medium', price_adjustment: 0 },
              { name: 'Hot', price_adjustment: 0 },
              { name: 'Extra Hot', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Chips', price: 2.50 },
          { name: 'Coleslaw', price: 1.50 },
          { name: 'Peri Peri Dip', price: 0.80 },
        ],
      },
      {
        name: '1/2 Peri Peri Chicken',
        slug: 'half-peri-peri-chicken',
        description: 'Half a chicken marinated in our signature peri peri sauce and flame-grilled to perfection.',
        base_price: 8.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: true,
        allergens: [],
        sort_order: 2,
        variants: [],
        options: [
          {
            name: 'Spice Level',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Lemon & Herb (Mild)', price_adjustment: 0 },
              { name: 'Medium', price_adjustment: 0 },
              { name: 'Hot', price_adjustment: 0 },
              { name: 'Extra Hot', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: '2 Regular Sides', price: 4.50 },
          { name: 'Peri Peri Dip', price: 0.80 },
        ],
      },
      {
        name: 'Whole Peri Peri Chicken',
        slug: 'whole-peri-peri-chicken',
        description: 'A whole chicken marinated and flame-grilled. Serves 2-3. Comes with 2 large sides.',
        base_price: 16.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: true,
        allergens: [],
        sort_order: 3,
        variants: [],
        options: [
          {
            name: 'Spice Level',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Lemon & Herb (Mild)', price_adjustment: 0 },
              { name: 'Medium', price_adjustment: 0 },
              { name: 'Hot', price_adjustment: 0 },
              { name: 'Extra Hot', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Extra Side', price: 3.00 },
          { name: 'Peri Peri Dip', price: 0.80 },
        ],
      },
      {
        name: 'Peri Peri Wings (8 pcs)',
        slug: 'peri-peri-wings',
        description: '8 flame-grilled chicken wings in our signature peri peri marinade. Addictive stuff.',
        base_price: 6.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: true,
        allergens: [],
        sort_order: 4,
        variants: [],
        options: [
          {
            name: 'Spice Level',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Lemon & Herb (Mild)', price_adjustment: 0 },
              { name: 'Medium', price_adjustment: 0 },
              { name: 'Hot', price_adjustment: 0 },
              { name: 'Extra Hot', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Chips', price: 2.50 },
          { name: 'Peri Peri Dip', price: 0.80 },
        ],
      },
    ],
  },

  // =====================================================
  // CHICKEN
  // =====================================================
  {
    category: {
      name: 'Chicken',
      slug: 'chicken',
      description: 'Crispy fried chicken, nuggets, and strips. Classic takeaway comfort food.',
      sort_order: 7,
    },
    products: [
      {
        name: 'Chicken Nuggets (6 pcs)',
        slug: 'chicken-nuggets-6',
        description: '6 crispy breaded chicken nuggets. Served with your choice of dip.',
        base_price: 3.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Egg'],
        sort_order: 1,
        variants: [],
        options: [
          {
            name: 'Dip',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Ketchup', price_adjustment: 0 },
              { name: 'BBQ', price_adjustment: 0 },
              { name: 'Garlic Mayo', price_adjustment: 0 },
              { name: 'Sweet Chilli', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Chips', price: 2.50 },
        ],
      },
      {
        name: 'Chicken Nuggets (9 pcs)',
        slug: 'chicken-nuggets-9',
        description: '9 crispy breaded chicken nuggets with your choice of dip.',
        base_price: 4.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Egg'],
        sort_order: 2,
        variants: [],
        options: [
          {
            name: 'Dip',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Ketchup', price_adjustment: 0 },
              { name: 'BBQ', price_adjustment: 0 },
              { name: 'Garlic Mayo', price_adjustment: 0 },
              { name: 'Sweet Chilli', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Chips', price: 2.50 },
        ],
      },
      {
        name: 'Chicken Strips (3 pcs)',
        slug: 'chicken-strips-3',
        description: '3 crispy breaded chicken strips. Served with your choice of dip.',
        base_price: 4.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Egg'],
        sort_order: 3,
        variants: [],
        options: [
          {
            name: 'Dip',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Ketchup', price_adjustment: 0 },
              { name: 'BBQ', price_adjustment: 0 },
              { name: 'Garlic Mayo', price_adjustment: 0 },
              { name: 'Sweet Chilli', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Chips', price: 2.50 },
        ],
      },
      {
        name: 'Popcorn Chicken',
        slug: 'popcorn-chicken',
        description: 'Bite-sized crispy chicken pieces. Perfect for snacking. Served with a dip.',
        base_price: 4.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Egg'],
        sort_order: 4,
        variants: [],
        options: [
          {
            name: 'Dip',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Ketchup', price_adjustment: 0 },
              { name: 'BBQ', price_adjustment: 0 },
              { name: 'Garlic Mayo', price_adjustment: 0 },
              { name: 'Sweet Chilli', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Chips', price: 2.50 },
        ],
      },
      {
        name: 'Chicken Strip Wrap',
        slug: 'chicken-strip-wrap',
        description: '3 crispy chicken strips with lettuce, tomato, and mayo in a toasted tortilla wrap.',
        base_price: 6.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Egg', 'Dairy'],
        sort_order: 5,
        variants: [],
        options: [],
        addons: [
          { name: 'Chips', price: 2.50 },
          { name: 'Make it a Meal', price: 3.50 },
        ],
      },
    ],
  },

  // =====================================================
  // SIDES
  // =====================================================
  {
    category: {
      name: 'Sides',
      slug: 'sides',
      description: 'Chips, onion rings, and all the extras that make a meal complete.',
      sort_order: 8,
    },
    products: [
      {
        name: 'Chips',
        slug: 'chips',
        description: 'Golden, crispy chips. The essential takeaway side.',
        base_price: 2.50,
        is_popular: true,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 1,
        variants: [
          { name: 'Regular', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 1.50, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Cheese', price: 1.00 },
          { name: 'Garlic Mayo Dip', price: 0.80 },
        ],
      },
      {
        name: 'Cheesy Chips',
        slug: 'cheesy-chips',
        description: 'Our crispy chips loaded with melted cheese. Utterly irresistible.',
        base_price: 3.50,
        is_popular: true,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: false,
        allergens: ['Dairy'],
        sort_order: 2,
        variants: [
          { name: 'Regular', price_adjustment: 0, is_default: true, sort_order: 1 },
          { name: 'Large', price_adjustment: 1.50, is_default: false, sort_order: 2 },
        ],
        options: [],
        addons: [
          { name: 'Doner Meat on Top', price: 3.00 },
          { name: 'Jalapeños', price: 0.50 },
        ],
      },
      {
        name: 'Onion Rings (8 pcs)',
        slug: 'onion-rings',
        description: '8 crispy battered onion rings. Golden and crunchy.',
        base_price: 3.00,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten'],
        sort_order: 3,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Coleslaw',
        slug: 'coleslaw',
        description: 'Fresh and creamy coleslaw. The perfect kebab companion.',
        base_price: 1.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: false,
        allergens: ['Egg'],
        sort_order: 4,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Garlic Bread',
        slug: 'garlic-bread',
        description: 'Toasted garlic bread with melted butter. Simple and delicious.',
        base_price: 2.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 5,
        variants: [],
        options: [],
        addons: [
          { name: 'Cheese', price: 1.00 },
        ],
      },
      {
        name: 'Garlic Bread with Cheese',
        slug: 'garlic-bread-cheese',
        description: 'Toasted garlic bread topped with melted mozzarella. Next level.',
        base_price: 3.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 6,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Mozzarella Sticks (6 pcs)',
        slug: 'mozzarella-sticks',
        description: '6 breaded mozzarella sticks with a gooey centre. Served with marinara dip.',
        base_price: 4.00,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 7,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Side Salad',
        slug: 'side-salad',
        description: 'Fresh mixed salad with lettuce, tomato, cucumber, onion, and red cabbage.',
        base_price: 2.00,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 8,
        variants: [],
        options: [],
        addons: [],
      },
    ],
  },

  // =====================================================
  // KIDS MEALS
  // =====================================================
  {
    category: {
      name: 'Kids Meals',
      slug: 'kids-meals',
      description: 'Smaller portions for smaller appetites. Each meal comes with chips and a drink.',
      sort_order: 9,
    },
    products: [
      {
        name: 'Kids Burger Meal',
        slug: 'kids-burger-meal',
        description: 'Junior beef burger with ketchup, served with small chips and a Capri-Sun. For kids under 10.',
        base_price: 4.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 1,
        variants: [],
        options: [],
        addons: [
          { name: 'Cheese', price: 0.50 },
        ],
      },
      {
        name: 'Kids Chicken Nugget Meal (4 pcs)',
        slug: 'kids-nugget-meal',
        description: '4 chicken nuggets with small chips, ketchup dip, and a Capri-Sun.',
        base_price: 4.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Egg'],
        sort_order: 2,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Kids Fish Fingers (4 pcs)',
        slug: 'kids-fish-fingers',
        description: '4 crispy fish fingers with small chips and a Capri-Sun.',
        base_price: 4.50,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Fish', 'Egg'],
        sort_order: 3,
        variants: [],
        options: [],
        addons: [],
      },
    ],
  },

  // =====================================================
  // DESSERTS
  // =====================================================
  {
    category: {
      name: 'Desserts',
      slug: 'desserts',
      description: 'Sweet treats to finish your meal. Because there\'s always room for dessert.',
      sort_order: 10,
    },
    products: [
      {
        name: 'Baklava (2 pcs)',
        slug: 'baklava',
        description: 'Traditional filo pastry with chopped nuts and honey syrup. Rich and sweet.',
        base_price: 3.00,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Nuts', 'Dairy'],
        sort_order: 1,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Chocolate Fudge Cake',
        slug: 'chocolate-fudge-cake',
        description: 'Rich and indulgent chocolate fudge cake. Warm, gooey, and irresistible.',
        base_price: 3.50,
        is_popular: true,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 2,
        variants: [],
        options: [],
        addons: [
          { name: 'Ice Cream', price: 1.50 },
        ],
      },
      {
        name: 'New York Cheesecake',
        slug: 'new-york-cheesecake',
        description: 'Creamy baked cheesecake on a biscuit base. Classic dessert done right.',
        base_price: 3.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy', 'Egg'],
        sort_order: 3,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Ice Cream (2 scoops)',
        slug: 'ice-cream',
        description: 'Two scoops of creamy vanilla ice cream. Simple and satisfying.',
        base_price: 2.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: false,
        allergens: ['Dairy'],
        sort_order: 4,
        variants: [],
        options: [
          {
            name: 'Flavour',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Vanilla', price_adjustment: 0 },
              { name: 'Chocolate', price_adjustment: 0 },
              { name: 'Strawberry', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Chocolate Sauce', price: 0.50 },
        ],
      },
    ],
  },

  // =====================================================
  // DRINKS
  // =====================================================
  {
    category: {
      name: 'Drinks',
      slug: 'drinks',
      description: 'Cold drinks to wash it all down.',
      sort_order: 11,
    },
    products: [
      {
        name: 'Coca-Cola (330ml can)',
        slug: 'coca-cola-can',
        description: 'Ice-cold Coca-Cola. The classic.',
        base_price: 1.20,
        is_popular: true,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 1,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Diet Coke (330ml can)',
        slug: 'diet-coke-can',
        description: 'Sugar-free, same great Coke taste.',
        base_price: 1.20,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 2,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Fanta (330ml can)',
        slug: 'fanta-can',
        description: 'Fruity Fanta orange. Bright and refreshing.',
        base_price: 1.20,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 3,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Sprite (330ml can)',
        slug: 'sprite-can',
        description: 'Lemon-lime Sprite. Crisp and clean.',
        base_price: 1.20,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 4,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Water (500ml)',
        slug: 'water',
        description: 'Still mineral water. Stay hydrated.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 5,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Coca-Cola (1.5L bottle)',
        slug: 'coca-cola-bottle',
        description: 'Large bottle of Coca-Cola. Perfect for sharing.',
        base_price: 2.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 6,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Tango (330ml can)',
        slug: 'tango-can',
        description: 'Tango orange. Bold and zesty.',
        base_price: 1.20,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 7,
        variants: [],
        options: [],
        addons: [],
      },
    ],
  },

  // =====================================================
  // MEAL DEALS
  // =====================================================
  {
    category: {
      name: 'Meal Deals',
      slug: 'meal-deals',
      description: 'Our best value combos. Save money when you bundle.',
      sort_order: 12,
    },
    products: [
      {
        name: 'Kebab Meal Deal',
        slug: 'kebab-meal-deal',
        description: 'Any small kebab + regular chips + can of drink. Save £1.50 vs buying separately.',
        base_price: 8.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 1,
        variants: [],
        options: [
          {
            name: 'Kebab Choice',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Doner Kebab (Small)', price_adjustment: 0 },
              { name: 'Chicken Doner (Small)', price_adjustment: 0 },
              { name: 'Falafel Kebab', price_adjustment: 0 },
            ],
          },
          {
            name: 'Drink',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Coca-Cola', price_adjustment: 0 },
              { name: 'Diet Coke', price_adjustment: 0 },
              { name: 'Fanta', price_adjustment: 0 },
              { name: 'Sprite', price_adjustment: 0 },
              { name: 'Tango', price_adjustment: 0 },
              { name: 'Water', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Upgrade to Large Kebab', price: 2.00 },
          { name: 'Upgrade to Cheesy Chips', price: 1.00 },
        ],
      },
      {
        name: 'Burger Meal Deal',
        slug: 'burger-meal-deal',
        description: 'Any burger + regular chips + can of drink. A proper meal deal.',
        base_price: 7.50,
        is_popular: true,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 2,
        variants: [],
        options: [
          {
            name: 'Burger Choice',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Beef Burger', price_adjustment: 0 },
              { name: 'Cheeseburger', price_adjustment: 0.80 },
              { name: 'Chicken Burger', price_adjustment: 0.50 },
              { name: 'Veggie Burger', price_adjustment: 0 },
            ],
          },
          {
            name: 'Drink',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Coca-Cola', price_adjustment: 0 },
              { name: 'Diet Coke', price_adjustment: 0 },
              { name: 'Fanta', price_adjustment: 0 },
              { name: 'Sprite', price_adjustment: 0 },
              { name: 'Tango', price_adjustment: 0 },
              { name: 'Water', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Extra Patty', price: 2.00 },
          { name: 'Upgrade to Cheesy Chips', price: 1.00 },
        ],
      },
      {
        name: 'Pizza Deal',
        slug: 'pizza-deal',
        description: 'Any 10" pizza + regular chips + can of drink. Pizza night, sorted.',
        base_price: 10.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 3,
        variants: [],
        options: [
          {
            name: 'Pizza Choice',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Margherita', price_adjustment: 0 },
              { name: 'Pepperoni', price_adjustment: 1.00 },
              { name: 'Hawaiian', price_adjustment: 1.00 },
              { name: 'Vegetarian', price_adjustment: 1.00 },
            ],
          },
          {
            name: 'Drink',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Coca-Cola', price_adjustment: 0 },
              { name: 'Diet Coke', price_adjustment: 0 },
              { name: 'Fanta', price_adjustment: 0 },
              { name: 'Sprite', price_adjustment: 0 },
              { name: 'Tango', price_adjustment: 0 },
              { name: 'Water', price_adjustment: 0 },
            ],
          },
        ],
        addons: [
          { name: 'Upgrade to 12" Pizza', price: 2.00 },
          { name: 'Upgrade to Cheesy Chips', price: 1.00 },
        ],
      },
      {
        name: 'Family Feast',
        slug: 'family-feast',
        description: '2 large kebabs + 2 large chips + garlic bread + 1.5L Coke. Feeds 3-4. Save £5!',
        base_price: 22.00,
        is_popular: false,
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten', 'Dairy'],
        sort_order: 4,
        variants: [],
        options: [
          {
            name: 'Kebab 1',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Large Doner', price_adjustment: 0 },
              { name: 'Large Chicken Doner', price_adjustment: 0 },
              { name: 'Large Mixed', price_adjustment: 2.00 },
            ],
          },
          {
            name: 'Kebab 2',
            option_type: 'single',
            is_required: true,
            choices: [
              { name: 'Large Doner', price_adjustment: 0 },
              { name: 'Large Chicken Doner', price_adjustment: 0 },
              { name: 'Large Mixed', price_adjustment: 2.00 },
            ],
          },
        ],
        addons: [
          { name: 'Add 2 Desserts', price: 5.00 },
        ],
      },
    ],
  },

  // =====================================================
  // SAUCES & EXTRAS
  // =====================================================
  {
    category: {
      name: 'Sauces & Extras',
      slug: 'sauces-extras',
      description: 'Extra sauces, dips, and everything you need to customise your order.',
      sort_order: 13,
    },
    products: [
      {
        name: 'Garlic Mayo Dip',
        slug: 'garlic-mayo',
        description: 'Our signature garlic mayo. Creamy, garlicky, perfect with everything.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: false,
        allergens: ['Egg', 'Dairy'],
        sort_order: 1,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Chilli Sauce Dip',
        slug: 'chilli-sauce',
        description: 'Spicy chilli sauce. Adds proper heat to any dish.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: true,
        allergens: [],
        sort_order: 2,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'BBQ Sauce Dip',
        slug: 'bbq-sauce',
        description: 'Smoky BBQ sauce. Great with chicken and burgers.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 3,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Ketchup Dip',
        slug: 'ketchup',
        description: 'Classic ketchup. You know what it is.',
        base_price: 0.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 4,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Burger Sauce Dip',
        slug: 'burger-sauce',
        description: 'Tangy burger sauce. The secret to a perfect burger.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: false,
        is_gluten_free: true,
        is_spicy: false,
        allergens: ['Egg'],
        sort_order: 5,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Sweet Chilli Dip',
        slug: 'sweet-chilli',
        description: 'Sweet with a gentle kick. Perfect for chicken and wraps.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: [],
        sort_order: 6,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Peri Peri Dip',
        slug: 'peri-peri-dip',
        description: 'Our special peri peri sauce in a dip pot. Brings the heat.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: true,
        allergens: [],
        sort_order: 7,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Extra Pitta Bread',
        slug: 'extra-pitta',
        description: 'A fresh, warm pitta bread. Perfect for mopping up.',
        base_price: 0.80,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: false,
        is_spicy: false,
        allergens: ['Gluten'],
        sort_order: 8,
        variants: [],
        options: [],
        addons: [],
      },
      {
        name: 'Tub of Hummus',
        slug: 'hummus-tub',
        description: 'Creamy homemade hummus. Great with pitta or as a side.',
        base_price: 1.50,
        is_popular: false,
        is_vegetarian: true,
        is_vegan: true,
        is_gluten_free: true,
        is_spicy: false,
        allergens: ['Sesame'],
        sort_order: 9,
        variants: [],
        options: [],
        addons: [],
      },
    ],
  },
];

async function seed() {
  console.log('🌱 Seeding Ali\'s Kebab House menu...\n');

  // Get store
  const { data: store, error: storeError } = await supabase
    .from('stores')
    .select('id')
    .limit(1)
    .single();

  if (storeError || !store) {
    console.error('❌ Store not found. Run migration first.');
    process.exit(1);
  }

  const storeId = store.id;

  // Clear existing menu data
  console.log('Clearing existing menu...');
  await supabase.from('product_addons').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('product_option_choices').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('product_options').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('product_variants').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  let totalProducts = 0;

  for (const data of menuData) {
    // Create category
    const { data: category, error: catError } = await supabase
      .from('categories')
      .insert({
        store_id: storeId,
        name: data.category.name,
        slug: data.category.slug,
        description: data.category.description,
        sort_order: data.category.sort_order,
        is_active: true,
      })
      .select('id')
      .single();

    if (catError || !category) {
      console.error(`❌ Failed to create category "${data.category.name}":`, catError);
      continue;
    }

    console.log(`📁 ${data.category.name} (${data.products.length} products)`);

    // Create products
    for (const product of data.products) {
      const { data: createdProduct, error: prodError } = await supabase
        .from('products')
        .insert({
          store_id: storeId,
          category_id: category.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          base_price: product.base_price,
          is_popular: product.is_popular,
          is_vegetarian: product.is_vegetarian,
          is_vegan: product.is_vegan,
          is_gluten_free: product.is_gluten_free,
          is_spicy: product.is_spicy,
          allergens: product.allergens,
          sort_order: product.sort_order,
          is_active: true,
        })
        .select('id')
        .single();

      if (prodError || !createdProduct) {
        console.error(`  ❌ ${product.name}:`, prodError);
        continue;
      }

      // Variants
      for (const variant of product.variants) {
        await supabase.from('product_variants').insert({
          product_id: createdProduct.id,
          name: variant.name,
          price_adjustment: variant.price_adjustment,
          is_default: variant.is_default,
          sort_order: variant.sort_order,
          is_active: true,
        });
      }

      // Options
      for (const option of product.options) {
        const { data: createdOption } = await supabase
          .from('product_options')
          .insert({
            product_id: createdProduct.id,
            name: option.name,
            option_type: option.option_type,
            is_required: option.is_required,
            sort_order: 0,
          })
          .select('id')
          .single();

        if (createdOption) {
          for (const choice of option.choices) {
            await supabase.from('product_option_choices').insert({
              option_id: createdOption.id,
              name: choice.name,
              price_adjustment: choice.price_adjustment,
              sort_order: 0,
              is_active: true,
            });
          }
        }
      }

      // Addons
      for (const addon of product.addons) {
        await supabase.from('product_addons').insert({
          product_id: createdProduct.id,
          name: addon.name,
          price: addon.price,
          is_active: true,
        });
      }

      totalProducts++;
    }
  }

  console.log(`\n✅ Seeded ${totalProducts} products across ${menuData.length} categories.`);
}

if (require.main === module || (typeof process !== 'undefined' && process.argv[1]?.endsWith('seed-menu.ts'))) {
  seed().catch(console.error);
}
