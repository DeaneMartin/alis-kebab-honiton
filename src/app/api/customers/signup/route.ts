import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';

const Input = z.object({
  email: z.string().email().max(200),
  name: z.string().min(1).max(100).optional(),
  phone: z.string().max(40).optional(),
  marketing_consent: z.boolean().default(true),
});

/**
 * Public "create marketing record" endpoint. Called from the /account signup
 * form OR from a footer newsletter form. Inserts/updates a customer row so the
 * restaurant has the contact for marketing immediately — even before the
 * customer places their first order.
 */
export async function POST(req: NextRequest) {
  try {
    const parsed = Input.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { email, name, phone, marketing_consent } = parsed.data;

    const { data: store } = await supabaseAdmin.from('stores').select('id').limit(1).single();
    if (!store) return NextResponse.json({ error: 'Store not found' }, { status: 500 });

    // Find or create customer
    const { data: existing } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('store_id', store.id)
      .eq('email', email.toLowerCase())
      .maybeSingle();

    let customerId: string;
    if (existing) {
      customerId = existing.id;
      // Update: refresh consent + name/phone if new value provided
      const update: Record<string, unknown> = { marketing_consent };
      if (name) {
        const parts = name.trim().split(/\s+/);
        update.first_name = parts[0];
        update.last_name = parts.slice(1).join(' ') || '';
      }
      if (phone) update.phone = phone;
      await supabaseAdmin.from('customers').update(update).eq('id', customerId);
    } else {
      const parts = (name || email.split('@')[0]).trim().split(/\s+/);
      const { data: created, error: cErr } = await supabaseAdmin
        .from('customers')
        .insert({
          store_id: store.id,
          first_name: parts[0],
          last_name: parts.slice(1).join(' ') || '',
          email: email.toLowerCase(),
          phone: phone || null,
          marketing_consent,
          total_orders: 0,
          total_spent: 0,
        })
        .select('id')
        .single();
      if (cErr || !created) return NextResponse.json({ error: cErr?.message || 'Could not create customer' }, { status: 500 });
      customerId = created.id;
    }

    // Marketing consent record (separate table for audit trail)
    if (marketing_consent) {
      await supabaseAdmin
        .from('marketing_consent')
        .upsert(
          {
            customer_id: customerId,
            email_marketing: true,
            consent_source: 'signup',
            consented_at: new Date().toISOString(),
          },
          { onConflict: 'customer_id' }
        );
    }

    return NextResponse.json({ ok: true, customerId });
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Signup failed' }, { status: 500 });
  }
}
