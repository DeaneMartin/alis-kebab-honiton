// Seed store_hours with Ali's Kebab House opening hours
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function seed() {
  const { data: store } = await supabase.from('stores').select('id').limit(1).single();
  if (!store) { console.error('No store found'); process.exit(1); }

  const hours = [
    { day: 'Monday',    day_of_week: 0, open: '15:30', close: '23:00' },
    { day: 'Tuesday',   day_of_week: 1, open: '15:30', close: '23:00' },
    { day: 'Wednesday', day_of_week: 2, open: '15:30', close: '23:00' },
    { day: 'Thursday',  day_of_week: 3, open: '15:30', close: '23:00' },
    { day: 'Friday',    day_of_week: 4, open: '15:30', close: '01:00' }, // late
    { day: 'Saturday',  day_of_week: 5, open: '15:30', close: '01:00' }, // late
    { day: 'Sunday',    day_of_week: 6, open: '15:30', close: '23:00' },
  ];

  // Clear existing
  await supabase.from('store_hours').delete().eq('store_id', store.id);

  const { data, error } = await supabase.from('store_hours').insert(
    hours.map(h => ({
      store_id: store.id,
      day_of_week: h.day_of_week,
      open_time: h.open,
      close_time: h.close,
      is_closed: false,
    }))
  ).select('*');

  if (error) {
    console.error('Error seeding hours:', error);
    process.exit(1);
  }

  console.log(`Seeded ${data.length} store hours`);
}

seed();
