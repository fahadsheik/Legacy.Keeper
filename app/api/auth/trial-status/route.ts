import { NextResponse } from 'next/server';
import { getUserFromCookie } from '@/lib/pocketbase/auth';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase/client';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getUserFromCookie();
    if (!user) return NextResponse.json({ expired: false });

    const pb = await getAuthenticatedPocketBase();
    const userData = await pb.collection('users').getOne(user.id, {
      fields: 'id,plan_type,trial_expiry,created,role',
    });

    // Exclude admin roles from trial checks
    const adminRoles = ['super_admin', 'admin', 'operations', 'support'];
    if (adminRoles.includes(userData.role)) {
      return NextResponse.json({ expired: false, paid: true });
    }

    // Also check if user has an active admin role in admin_user_roles collection
    try {
      const activeAdminRoles = await pb.collection('admin_user_roles').getList(1, 1, {
        filter: `user_id = "${user.id}" && status = "active"`,
      });
      
      // If user has any active admin role, they bypass trial checks
      if (activeAdminRoles.items.length > 0) {
        return NextResponse.json({ expired: false, paid: true });
      }
    } catch (err) {
      // Silently ignore if admin_user_roles check fails
      console.error('[trial-status] Admin role check failed:', err);
    }

    // Already paid — never expired
    if (userData.plan_type === 'paid') {
      return NextResponse.json({ expired: false, paid: true });
    }

    // Determine effective trial expiry:
    // Use trial_expiry field if set, otherwise created + 14 days
    let expiryDate: Date;
    if (userData.trial_expiry) {
      expiryDate = new Date(userData.trial_expiry);
    } else {
      expiryDate = new Date(userData.created);
      expiryDate.setDate(expiryDate.getDate() + 14);
    }

    const expired = new Date() > expiryDate;
    const daysLeft = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    return NextResponse.json({ expired, daysLeft: Math.max(0, daysLeft), paid: false });
  } catch {
    return NextResponse.json({ expired: false });
  }
}
