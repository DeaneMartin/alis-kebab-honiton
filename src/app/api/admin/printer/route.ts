import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/admin-guard';
import { loadPrinterConfig, savePrinterConfig } from '@/lib/printer/print';

const ConfigInput = z.object({
  provider: z.enum(['disabled', 'printnode', 'tcp', 'webhook', 'email']),
  printnode_api_key: z.string().optional(),
  printnode_printer_id: z.number().int().optional(),
  tcp_host: z.string().optional(),
  tcp_port: z.number().int().optional(),
  webhook_url: z.string().url().optional(),
  webhook_token: z.string().optional(),
  email_to: z.string().email().optional(),
  print_copies: z.number().int().min(1).max(5).optional(),
  paper_width: z.union([z.literal(32), z.literal(42), z.literal(48)]).optional(),
  store_header: z.string().max(80).optional(),
  print_qr: z.boolean().optional(),
});

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const cfg = await loadPrinterConfig(admin.storeId);
  return NextResponse.json({
    config: cfg ?? { provider: 'disabled' },
  });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = ConfigInput.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await savePrinterConfig(admin.storeId, parsed.data);
  return NextResponse.json({ ok: true });
}
