import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://tqcdocawizgllwpkycfe.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxY2RvY2F3aXpnbGx3cGt5Y2ZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzAzMDk2MSwiZXhwIjoyMDg4NjA2OTYxfQ.JSKrycdalLxFXmpoLZWjkUQrbZu8X6xDxs7GrjiiJTY'
);

// Insert store
const { data: store, error } = await supabase
  .from('stores')
  .insert({
    name: "Ali's Kebab House",
    slug: 'alis-kebab-house',
    address_line1: '135A High Street',
    town: 'Honiton',
    county: 'Devon',
    postcode: 'EX14 1HR',
    phone: '0140443518',
    latitude: 50.7994494,
    longitude: -3.1905310,
    cuisines: ['Kebab', 'Pizza', 'Burgers'],
    food_hygiene_rating: 5,
    delivery_charge: 2.00,
    min_order_delivery: 5.00,
  })
  .select('id')
  .single();

if (error) {
  console.error('Store insert failed:', error.message);
} else {
  console.log('✅ Store created:', store.id);

  // Insert store hours
  const hours = [
    { day_of_week: 1, type: 'collection', open_time: '15:45', close_time: '23:00' },
    { day_of_week: 1, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 2, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 2, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 3, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 3, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 4, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 4, type: 'delivery', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 5, type: 'collection', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 5, type: 'delivery', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 6, type: 'collection', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 6, type: 'delivery', open_time: '15:30', close_time: '01:00' },
    { day_of_week: 0, type: 'collection', open_time: '15:30', close_time: '23:00' },
    { day_of_week: 0, type: 'delivery', open_time: '15:30', close_time: '23:00' },
  ];

  const { error: hoursError } = await supabase
    .from('store_hours')
    .insert(hours.map(h => ({ ...h, store_id: store.id, is_closed: false })));

  if (hoursError) {
    console.error('Hours insert failed:', hoursError.message);
  } else {
    console.log('✅ Store hours created (14 entries)');
  }
}

