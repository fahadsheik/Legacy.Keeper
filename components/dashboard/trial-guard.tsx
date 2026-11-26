'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { X } from 'lucide-react';

export function TrialGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    // Don't check on the trial-expired page itself
    if (pathname === '/trial-expired') {
      setChecked(true);
      return;
    }

    // Early exit for portal routes - skip trial checks entirely
    // Operations, support, and admin portals have their own authentication
    if (pathname.startsWith('/operations') || pathname.startsWith('/support') || pathname.startsWith('/admin')) {
      setChecked(true);
      return;
    }

    // Check if we already have cached trial status (valid for 5 minutes)
    const cachedStatus = sessionStorage.getItem('trial_status');
    const cachedTime = sessionStorage.getItem('trial_status_time');
    
    if (cachedStatus && cachedTime) {
      const age = Date.now() - parseInt(cachedTime);
      // Cache valid for 5 minutes
      if (age < 5 * 60 * 1000) {
        const data = JSON.parse(cachedStatus);
        
        // Respect the paid flag - admin/paid users bypass all trial checks
        if (data.paid === true) {
          setDaysLeft(null);
          setChecked(true);
          return;
        }
        
        // For regular users (paid: false):
        // - If expired in cache, re-fetch to check if user was promoted or paid
        // - If trial in warning threshold (≤7 days), re-fetch to check for promotion
        // - Otherwise, use cached data for performance
        if (data.expired) {
          // Don't trust expired status in cache - user might have been promoted/paid
          // Fall through to fetch fresh data
        } else if (data.daysLeft !== null && data.daysLeft <= 7) {
          // Trial nearing expiration - re-fetch to check if user upgraded or was promoted
          // This ensures newly-promoted admins don't see stale warning banners
          // Fall through to fetch fresh data
        } else {
          // Active trial with plenty of time - safe to use cache
          setDaysLeft(data.daysLeft ?? null);
          setChecked(true);
          return;
        }
      }
    }

    // Fetch fresh data
    fetch('/api/auth/trial-status')
      .then(r => r.json())
      .then(data => {
        // Cache the result (including paid flag)
        sessionStorage.setItem('trial_status', JSON.stringify(data));
        sessionStorage.setItem('trial_status_time', Date.now().toString());
        
        // Respect the paid flag - admin/paid users bypass all trial checks
        if (data.paid === true) {
          setDaysLeft(null);
          setChecked(true);
          return;
        }
        
        if (data.expired) {
          router.replace('/trial-expired');
        } else {
          setDaysLeft(data.daysLeft ?? null);
          setChecked(true);
        }
      })
      .catch(() => setChecked(true));
  }, [pathname, router]);

  if (!checked) return null;

  return (
    <>
      {/* Trial banner — only show when active trial with ≤7 days left */}
      {daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && !bannerDismissed && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-white text-center text-sm py-2 px-4 font-medium flex items-center justify-center">
          <div className="flex items-center gap-2">
            <span>
              ⏳ Your free trial ends in <strong>{daysLeft} day{daysLeft !== 1 ? 's' : ''}</strong>.{' '}
              <button
                onClick={() => router.push('/trial-expired')}
                className="underline font-bold hover:text-amber-100 ml-1"
              >
                Subscribe now for ₹1,000/year →
              </button>
            </span>
          </div>
          <button
            onClick={() => setBannerDismissed(true)}
            className="absolute right-4 top-1/2 -translate-y-1/2 hover:bg-amber-600 rounded p-1 transition-colors"
            aria-label="Close banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {children}
    </>
  );
}
