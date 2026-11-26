export const dynamic = 'force-dynamic';

import { getUserFromCookie } from '@/lib/pocketbase/auth';
import { redirect } from 'next/navigation';
import { TrialExpiredClient } from '@/components/trial-expired/trial-expired-client';

export default async function TrialExpiredPage() {
  const user = await getUserFromCookie();
  if (!user) redirect('/');

  // If already paid, send them to dashboard
  const planType = (user as any).plan_type as string | undefined;
  if (planType === 'paid') redirect('/dashboard');

  return <TrialExpiredClient userEmail={user.email} userName={(user as any).name || ''} />;
}
