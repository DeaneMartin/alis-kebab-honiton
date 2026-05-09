'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { formatPrice, formatDateTime } from '@/lib/utils/formatting';
import type { Customer } from '@/types';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: store } = await supabase.from('stores').select('id').limit(1).single();
      if (!store) return;

      const { data } = await supabase
        .from('customers')
        .select('*')
        .eq('store_id', store.id)
        .order('total_spent', { ascending: false })
        .limit(100);
      setCustomers((data || []) as Customer[]);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p className="text-warm-light">Loading customers...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Customers</h1>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-warm-cream">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Name</th>
                <th className="text-left px-4 py-3 font-semibold">Email</th>
                <th className="text-center px-4 py-3 font-semibold">Orders</th>
                <th className="text-right px-4 py-3 font-semibold">Total Spent</th>
                <th className="text-center px-4 py-3 font-semibold">Marketing</th>
                <th className="text-left px-4 py-3 font-semibold">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-dark/5">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-warm-cream/50">
                  <td className="px-4 py-3 font-medium">{c.first_name} {c.last_name}</td>
                  <td className="px-4 py-3 text-warm-light">{c.email}</td>
                  <td className="px-4 py-3 text-center font-semibold">{c.total_orders}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(c.total_spent)}</td>
                  <td className="px-4 py-3 text-center">
                    {c.marketing_consent ? '✅' : '❌'}
                  </td>
                  <td className="px-4 py-3 text-warm-light text-xs">
                    {c.last_order_at ? formatDateTime(c.last_order_at) : '—'}
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-warm-light">
                    No customers yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex justify-between items-center">
        <p className="text-xs text-warm-light">{customers.length} customers</p>
        <button
          onClick={() => {
            const csv = [
              'Name,Email,Orders,Total Spent,Marketing,Last Order',
              ...customers.map((c) =>
                `"${c.first_name} ${c.last_name}","${c.email}","${c.total_orders}","${c.total_spent}","${c.marketing_consent}","${c.last_order_at || ''}"`
              ),
            ].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'customers.csv';
            a.click();
          }}
          className="btn-secondary text-sm"
        >
          Export CSV
        </button>
      </div>
    </div>
  );
}
