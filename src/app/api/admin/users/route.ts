import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { query, queryOne, execute } from '@/lib/db';
import { getCurrentUser, getRolePriority, hashPassword, ROLE_PRIORITY } from '@/lib/auth';

const MANAGEABLE_ROLES = ['super_admin', 'site_admin', 'content_admin', 'sales_manager', 'support_agent'] as const;

export async function GET() {
  const caller = await getCurrentUser();
  if (!caller || getRolePriority(caller.role) < ROLE_PRIORITY.support_agent) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const users = await query<any>(
    `SELECT id, email, display_name, role, business_id, active, approval_status, created_at
     FROM profiles
     WHERE role IN ('super_admin', 'site_admin', 'content_admin', 'sales_manager', 'support_agent')
     ORDER BY
       CASE role
         WHEN 'super_admin' THEN 1
         WHEN 'site_admin' THEN 2
         WHEN 'content_admin' THEN 3
         WHEN 'sales_manager' THEN 4
         ELSE 5
       END,
       created_at DESC`
  );

  return NextResponse.json({
    users,
    caller: {
      id: caller.id,
      email: caller.email,
      role: caller.role,
      priority: getRolePriority(caller.role),
    },
    rolePriorities: ROLE_PRIORITY,
  });
}

export async function POST(req: NextRequest) {
  const caller = await getCurrentUser();
  if (!caller) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const callerPriority = getRolePriority(caller.role);
  if (callerPriority < ROLE_PRIORITY.site_admin) {
    return NextResponse.json({ error: 'Only Super Admin or Site Admin can create admin users.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '');
  const displayName = String(body?.displayName || '').trim() || email.split('@')[0];
  const role = String(body?.role || '').trim();
  const businessId = body?.businessId ? String(body.businessId).trim() : null;

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
  }
  if (password.length < 12) {
    return NextResponse.json({ error: 'Password must be at least 12 characters.' }, { status: 400 });
  }
  if (!MANAGEABLE_ROLES.includes(role as any)) {
    return NextResponse.json({ error: 'Invalid admin role.' }, { status: 400 });
  }

  const targetPriority = getRolePriority(role);
  if (caller.role !== 'super_admin' && targetPriority >= callerPriority) {
    return NextResponse.json(
      { error: 'Higher priority required: you can only create roles below your own priority.' },
      { status: 403 }
    );
  }

  const existing = await queryOne<any>('SELECT id FROM profiles WHERE LOWER(email) = ?', [email]);
  if (existing) {
    return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
  }

  const id = uuidv4();
  const passwordHash = await hashPassword(password);

  await execute(
    `INSERT INTO profiles (id, email, password_hash, role, display_name, business_id, subscription_tier, active, approval_status)
     VALUES (?, ?, ?, ?, ?, ?, 'premium', 1, 'approved')`,
    [id, email, passwordHash, role, displayName, businessId]
  );

  return NextResponse.json({
    ok: true,
    user: { id, email, display_name: displayName, role, business_id: businessId, active: 1 },
  });
}

export async function PATCH(req: NextRequest) {
  const caller = await getCurrentUser();
  if (!caller) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const callerPriority = getRolePriority(caller.role);
  if (callerPriority < ROLE_PRIORITY.site_admin) {
    return NextResponse.json({ error: 'Insufficient priority.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const id = String(body?.id || '').trim();
  if (!id) return NextResponse.json({ error: 'User id is required.' }, { status: 400 });

  const target = await queryOne<any>('SELECT id, role FROM profiles WHERE id = ?', [id]);
  if (!target) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

  const targetPriority = getRolePriority(target.role);
  if (caller.role !== 'super_admin' && targetPriority >= callerPriority) {
    return NextResponse.json({ error: 'Cannot modify an admin with equal or higher priority.' }, { status: 403 });
  }

  const updates: string[] = [];
  const params: any[] = [];

  if (typeof body.role === 'string' && MANAGEABLE_ROLES.includes(body.role as any)) {
    if (caller.role !== 'super_admin' && getRolePriority(body.role) >= callerPriority) {
      return NextResponse.json({ error: 'Cannot assign a role at or above your priority.' }, { status: 403 });
    }
    updates.push('role = ?');
    params.push(body.role);
  }
  if (typeof body.active === 'boolean' || body.active === 0 || body.active === 1) {
    if (id === caller.id && !body.active) {
      return NextResponse.json({ error: 'Cannot deactivate your own active session.' }, { status: 400 });
    }
    updates.push('active = ?');
    params.push(body.active ? 1 : 0);
  }
  if (typeof body.password === 'string' && body.password.length >= 12) {
    updates.push('password_hash = ?');
    params.push(await hashPassword(body.password));
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: 'No valid fields to update.' }, { status: 400 });
  }

  params.push(id);
  await execute(`UPDATE profiles SET ${updates.join(', ')} WHERE id = ?`, params);

  return NextResponse.json({ ok: true });
}
