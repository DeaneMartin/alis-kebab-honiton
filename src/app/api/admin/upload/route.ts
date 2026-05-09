import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/admin-guard';

const BUCKET = 'menu-images';
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']);

/**
 * Upload a product/category image to Supabase Storage and return a public URL.
 * The first time it runs it will create the `menu-images` public bucket.
 *
 * Body: multipart/form-data with `file` (the image) and optional `folder` (e.g. 'products', 'categories').
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await req.formData();
  const file = form.get('file');
  const folder = (form.get('folder') as string | null) || 'products';

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: `File too large (max ${MAX_BYTES / 1024 / 1024}MB)` }, { status: 400 });
  }

  // Ensure the bucket exists (idempotent)
  try {
    const { data: buckets } = await supabaseAdmin.storage.listBuckets();
    const exists = buckets?.some((b) => b.name === BUCKET);
    if (!exists) {
      await supabaseAdmin.storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_BYTES });
    }
  } catch (err) {
    console.error('Bucket setup failed:', err);
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, '');
  const path = `${safeFolder}/${admin.storeId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  const buf = await file.arrayBuffer();

  const { error: upErr } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(path, buf, {
      contentType: file.type,
      cacheControl: '31536000',
      upsert: false,
    });

  if (upErr) {
    return NextResponse.json({ error: upErr.message }, { status: 500 });
  }

  const { data: pub } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(path);

  await supabaseAdmin.from('audit_logs').insert({
    store_id: admin.storeId,
    admin_user_id: admin.adminUserId,
    action: 'image.upload',
    entity_type: folder,
    new_values: { path, size: file.size, type: file.type },
  }).then(() => {}, () => {});

  return NextResponse.json({
    url: pub.publicUrl,
    path,
    size: file.size,
    type: file.type,
  });
}
