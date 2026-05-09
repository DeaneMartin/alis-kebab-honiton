import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export interface AdminContext {
  authId: string;
  email: string;
  storeId: string;
  adminUserId: string;
  role: 'owner' | 'manager' | 'staff';
}

/**
 * Returns the admin context for the current request, or `null` if the caller
 * is not signed in as an active admin user. API routes should:
 *
 *   const admin = await requireAdmin();
 *   if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
 */
export async function requireAdmin(): Promise<AdminContext | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: adminUser } = await supabaseAdmin
    .from('admin_users')
    .select('id, store_id, email, role, is_active')
    .eq('auth_id', user.id)
    .eq('is_active', true)
    .single();

  if (!adminUser) return null;

  return {
    authId: user.id,
    email: adminUser.email,
    storeId: adminUser.store_id,
    adminUserId: adminUser.id,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    role: (adminUser as any).role,
  };
}

/**
 * Bootstrap path: when the admin_users table is empty (fresh install) and the
 * caller's email is in ADMIN_EMAILS, auto-create them as the first owner.
 * Returns the resulting admin context, or null if the caller is not allowed.
 */
export async function requireAdminOrBootstrap(): Promise<AdminContext | null> {
  const existing = await requireAdmin();
  if (existing) return existing;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const seedEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!seedEmails.includes(user.email.toLowerCase())) return null;

  const { count } = await supabaseAdmin
    .from('admin_users')
    .select('*', { count: 'exact', head: true });
  if ((count || 0) > 0) return null; // bootstrap only when empty

  const { data: store } = await supabaseAdmin.from('stores').select('id').limit(1).single();
  if (!store) return null;

  const { data: created } = await supabaseAdmin
    .from('admin_users')
    .insert({
      store_id: store.id,
      auth_id: user.id,
      email: user.email,
      name: user.email,
      role: 'owner',
      is_active: true,
    })
    .select('id, store_id, email, role')
    .single();

  if (!created) return null;
  return {
    authId: user.id,
    email: created.email,
    storeId: created.store_id,
    adminUserId: created.id,
    role: 'owner',
  };
}
