'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { Store, StoreHours, DaySchedule } from '@/types';
import { getDayName, isStoreOpen as checkIsStoreOpen } from '@/lib/utils/formatting';

export function useStore() {
  const [store, setStore] = useState<Store | null>(null);
  const [hours, setHours] = useState<StoreHours[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStore() {
      const { data: storeData } = await supabase
        .from('stores')
        .select('*')
        .limit(1)
        .single();

      if (storeData) {
        setStore(storeData as Store);

        const { data: hoursData } = await supabase
          .from('store_hours')
          .select('*')
          .order('day_of_week');

        setHours((hoursData || []) as StoreHours[]);
      }
      setLoading(false);
    }

    loadStore();
  }, []);

  const isCollectionOpen = checkIsStoreOpen(hours, 'collection');
  const isDeliveryOpen = checkIsStoreOpen(hours, 'delivery');
  const isOpen = isCollectionOpen || isDeliveryOpen;

  const todayHours = hours
    .filter((h) => h.day_of_week === new Date().getDay())
    .map((h) => ({
      day: getDayName(h.day_of_week),
      type: h.type as 'collection' | 'delivery',
      open: h.open_time,
      close: h.close_time,
      isClosed: h.is_closed,
    }));

  return {
    store,
    hours,
    todayHours,
    isOpen,
    isCollectionOpen,
    isDeliveryOpen,
    loading,
  };
}
