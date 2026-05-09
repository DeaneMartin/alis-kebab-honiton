'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { ImageUpload } from '@/components/admin/ImageUpload';
import type { Store } from '@/types';

export default function AdminSettings() {
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    delivery_enabled: true,
    collection_enabled: true,
    cash_payment_enabled: true,
    card_payment_enabled: true,
    online_status: 'open' as 'open' | 'closed' | 'paused',
    paused_message: '',
    min_order_delivery: '5.00',
    delivery_charge: '2.00',
    delivery_time_min: '30',
    collection_time_min: '15',
    logo_url: '' as string | null,
  });

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('stores').select('*').limit(1).single();
      if (data) {
        const s = data as Store;
        setStore(s);
        setForm({
          delivery_enabled: s.delivery_enabled,
          collection_enabled: s.collection_enabled,
          cash_payment_enabled: s.cash_payment_enabled,
          card_payment_enabled: s.card_payment_enabled,
          online_status: s.online_status as 'open' | 'closed' | 'paused',
          paused_message: s.paused_message || '',
          min_order_delivery: String(s.min_order_delivery),
          delivery_charge: String(s.delivery_charge),
          delivery_time_min: String(s.delivery_time_min),
          collection_time_min: String(s.collection_time_min),
          logo_url: (s as Store & { logo_url?: string | null }).logo_url || '',
        });
      }
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    if (!store) return;
    setSaving(true);
    setMessage('');

    const { error } = await supabase
      .from('stores')
      .update({
        delivery_enabled: form.delivery_enabled,
        collection_enabled: form.collection_enabled,
        cash_payment_enabled: form.cash_payment_enabled,
        card_payment_enabled: form.card_payment_enabled,
        online_status: form.online_status,
        paused_message: form.online_status === 'paused' ? form.paused_message : null,
        min_order_delivery: parseFloat(form.min_order_delivery),
        delivery_charge: parseFloat(form.delivery_charge),
        delivery_time_min: parseInt(form.delivery_time_min),
        collection_time_min: parseInt(form.collection_time_min),
        logo_url: form.logo_url || null,
      })
      .eq('id', store.id);

    if (error) {
      setMessage('Error saving settings: ' + error.message);
    } else {
      setMessage('Settings saved successfully.');
    }
    setSaving(false);
  };

  if (loading) return <p className="text-warm-light">Loading settings...</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Store Settings</h1>

      {message && (
        <div className={`mb-6 rounded-xl px-4 py-3 text-sm ${message.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message}
        </div>
      )}

      <div className="space-y-6">
        {/* Logo */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-1">Logo</h2>
          <p className="text-sm text-warm-light mb-4">
            Shows in the header of every page. Drop in a transparent PNG for best results.
          </p>
          <div className="max-w-xs">
            <ImageUpload
              value={form.logo_url}
              onChange={(url) => setForm({ ...form, logo_url: url || '' })}
              folder="logos"
            />
          </div>
        </div>

        {/* Ordering */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Online Ordering</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Store Status</label>
              <div className="flex gap-2">
                {(['open', 'closed', 'paused'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm({ ...form, online_status: s })}
                    className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                      form.online_status === s
                        ? s === 'open' ? 'bg-green-500 text-white' : s === 'paused' ? 'bg-amber-500 text-white' : 'bg-red-500 text-white'
                        : 'bg-warm-cream text-warm-light'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {form.online_status === 'paused' && (
              <div>
                <label className="block text-sm font-medium mb-1">Paused message</label>
                <input
                  type="text"
                  value={form.paused_message}
                  onChange={(e) => setForm({ ...form, paused_message: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Back open at 5 PM"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-warm-dark/10">
                <input
                  type="checkbox"
                  checked={form.collection_enabled}
                  onChange={(e) => setForm({ ...form, collection_enabled: e.target.checked })}
                  className="h-4 w-4 rounded text-brand-500"
                />
                <span className="text-sm font-medium">Enable Collection</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-warm-dark/10">
                <input
                  type="checkbox"
                  checked={form.delivery_enabled}
                  onChange={(e) => setForm({ ...form, delivery_enabled: e.target.checked })}
                  className="h-4 w-4 rounded text-brand-500"
                />
                <span className="text-sm font-medium">Enable Delivery</span>
              </label>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Pricing & Timing</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">Min Order (Delivery) £</label>
              <input type="number" step="0.01" value={form.min_order_delivery} onChange={(e) => setForm({ ...form, min_order_delivery: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Delivery Charge £</label>
              <input type="number" step="0.01" value={form.delivery_charge} onChange={(e) => setForm({ ...form, delivery_charge: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Delivery Time (min)</label>
              <input type="number" value={form.delivery_time_min} onChange={(e) => setForm({ ...form, delivery_time_min: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Collection Time (min)</label>
              <input type="number" value={form.collection_time_min} onChange={(e) => setForm({ ...form, collection_time_min: e.target.value })} className="input-field" />
            </div>
          </div>
        </div>

        {/* Payments */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Payment Methods</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-warm-dark/10">
              <input type="checkbox" checked={form.card_payment_enabled} onChange={(e) => setForm({ ...form, card_payment_enabled: e.target.checked })} className="h-4 w-4 rounded text-brand-500" />
              <span className="text-sm font-medium">Card Payment (Stripe)</span>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl border border-warm-dark/10">
              <input type="checkbox" checked={form.cash_payment_enabled} onChange={(e) => setForm({ ...form, cash_payment_enabled: e.target.checked })} className="h-4 w-4 rounded text-brand-500" />
              <span className="text-sm font-medium">Cash on Collection</span>
            </label>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
