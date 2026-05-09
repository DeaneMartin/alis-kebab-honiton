import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

const ConfigInput = z.object({
  provider: z.enum(['manual', 'webhook', 'square', 'sumup', 'zettle', 'dojo', 'lightspeed', 'eposnow', 'foodhub', 'custom']),
  is_active: z.boolean().default(true),
  api_key_encrypted: z.string().nullable().optional(),
  api_endpoint: z.string().url().nullable().optional(),
  location_id: z.string().nullable().optional(),
  settings: z.record(z.unknown()).optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data } = await supabaseAdmin
    .from('pos_integrations')
    .select('*')
    .eq('store_id', admin.storeId);
  return NextResponse.json({ integrations: data || [] });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = ConfigInput.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  // Only one active integration at a time
  if (parsed.data.is_active) {
    await supabaseAdmin
      .from('pos_integrations')
      .update({ is_active: false })
      .eq('store_id', admin.storeId);
  }

  const { data, error } = await supabaseAdmin
    .from('pos_integrations')
    .upsert(
      { ...parsed.data, store_id: admin.storeId },
      { onConflict: 'store_id,provider' }
    )
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}
