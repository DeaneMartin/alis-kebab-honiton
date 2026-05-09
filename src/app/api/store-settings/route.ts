import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function GET() {
  const [storeRes, hoursRes] = await Promise.all([
    supabaseAdmin.from('stores').select('*').limit(1).single(),
    supabaseAdmin.from('store_hours').select('*').order('day_of_week'),
  ]);

  if (!storeRes.data) {
    return NextResponse.json({ error: 'Store not configured' }, { status: 404 });
  }

  // Public-safe subset
  const s = storeRes.data;
  return NextResponse.json({
    name: s.name,
    address: {
      line1: s.address_line1,
      line2: s.address_line2,
      town: s.town,
      county: s.county,
      postcode: s.postcode,
    },
    phone: s.phone,
    email: s.email,
    is_ordering_enabled: s.online_status === 'open',
    collection_enabled: s.collection_enabled,
    delivery_enabled: s.delivery_enabled,
    cash_payment_enabled: s.cash_payment_enabled,
    card_payment_enabled: s.card_payment_enabled,
    min_order_delivery: Number(s.min_order_delivery),
    min_order_collection: Number(s.min_order_collection),
    delivery_charge: Number(s.delivery_charge),
    delivery_time_min: s.delivery_time_min,
    collection_time_min: s.collection_time_min,
    online_status: s.online_status,
    paused_message: s.paused_message,
    food_hygiene_rating: s.food_hygiene_rating,
    cuisines: s.cuisines || [],
    opening_hours: hoursRes.data || [],
  });
}
