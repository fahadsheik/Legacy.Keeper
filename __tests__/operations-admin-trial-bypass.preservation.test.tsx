/**
 * Preservation Property Tests - Regular User Trial Enforcement
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**
 * 
 * CRITICAL: These tests MUST PASS on unfixed code - they establish baseline behavior.
 * 
 * This test suite observes and captures the existing trial enforcement behavior
 * for regular users (those WITHOUT admin_user_roles). After the bugfix is applied,
 * these same tests must continue to pass, ensuring no regressions were introduced.
 * 
 * Observation-First Methodology:
 * - Run tests on UNFIXED code first to observe baseline behavior
 * - Tests encode the observed behavior patterns
 * - After fix, tests verify behavior is preserved for non-admin users
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { TrialGuard } from '@/components/dashboard/trial-guard';
import { useRouter, usePathname } from 'next/navigation';
import React from 'react';
import * as fc from 'fast-check';

// Mock Next.js navigation hooks
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
}));

describe('Preservation: Regular User Trial Enforcement (Requirements 3.1-3.6)', () => {
  let mockRouter: any;
  let mockFetch: any;

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockRouter = {
      push: vi.fn(),
      replace: vi.fn(),
    };
    (useRouter as any).mockReturnValue(mockRouter);
    (usePathname as any).mockReturnValue('/dashboard');

    sessionStorage.clear();

    mockFetch = vi.fn();
    global.fetch = mockFetch;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Property 3.1: Active Trial Access (Preservation)
   * 
   * Regular users with active trials (days > 0) must continue to access dashboard
   * without any trial expiration redirects.
   * 
   * Input space: daysLeft in range [1, 14] representing active trial period
   */
  it('Preservation 3.1: Regular users with active trials access dashboard without redirect', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 14 }), // Active trial days
        async (daysLeft) => {
          // Reset mocks for each property test iteration
          vi.clearAllMocks();
          sessionStorage.clear();

          // Simulate regular user with active trial
          mockFetch.mockResolvedValueOnce({
            json: async () => ({
              expired: false,
              paid: false, // Regular user, not admin
              daysLeft,
            }),
            ok: true,
          });

          const TestComponent = () => (
            <TrialGuard>
              <div>Dashboard Content</div>
            </TrialGuard>
          );

          const { unmount } = render(<TestComponent />);

          await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
          });

          // Expected baseline behavior: No redirect for active trials
          expect(mockRouter.replace).not.toHaveBeenCalledWith('/trial-expired');
          
          // Expected baseline behavior: Dashboard content renders
          await waitFor(() => {
            expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
          });

          unmount();
        }
      ),
      { numRuns: 20 } // Test across multiple trial day values
    );
  });

  /**
   * Property 3.2: Expired Trial Redirect (Preservation)
   * 
   * Regular users with expired trials (created > 14 days ago, plan_type = 'trial')
   * must continue to be redirected to /trial-expired page.
   * 
   * This is the core trial enforcement mechanism that must be preserved.
   */
  it('Preservation 3.2: Regular users with expired trials are redirected to /trial-expired', async () => {
    // Simulate regular user with expired trial
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: true, // Trial has expired
        paid: false, // Regular user
        daysLeft: 0,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Dashboard Content</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
    });

    // Expected baseline behavior: Redirect to trial expired page
    expect(mockRouter.replace).toHaveBeenCalledWith('/trial-expired');
    
    // Expected baseline behavior: Dashboard content does NOT render
    expect(screen.queryByText('Dashboard Content')).not.toBeInTheDocument();
  });

  /**
   * Property 3.3: Paid Subscription Access (Preservation)
   * 
   * Regular users with paid subscriptions (plan_type = 'paid') must continue to
   * access dashboard without any trial checks or restrictions.
   * 
   * This differs from admin users: both have paid: true, but regular paid users
   * earned this status through subscription payment, not admin roles.
   */
  it('Preservation 3.3: Regular paid users access dashboard without trial checks', async () => {
    // Simulate regular user with paid subscription
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true, // Paid through subscription, not admin role
        daysLeft: null, // No trial days for paid users
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Dashboard Content</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
    });

    // Expected baseline behavior: No redirect
    expect(mockRouter.replace).not.toHaveBeenCalledWith('/trial-expired');
    
    // Expected baseline behavior: Dashboard content renders
    await waitFor(() => {
      expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
    });

    // Expected baseline behavior: No trial warning banner
    expect(screen.queryByText(/Your free trial ends in/i)).not.toBeInTheDocument();
  });

  /**
   * Property 3.4: Trial Warning Banner (Preservation)
   * 
   * Regular users with ≤7 days remaining must continue to see the trial warning
   * banner at the top of the dashboard.
   * 
   * Input space: daysLeft in range [1, 7] representing warning threshold period
   */
  it('Preservation 3.4: Regular users with ≤7 days see trial warning banner', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 7 }), // Warning threshold: 1-7 days
        async (daysLeft) => {
          // Reset mocks for each iteration
          vi.clearAllMocks();
          sessionStorage.clear();
          (usePathname as any).mockReturnValue('/dashboard');

          // Simulate regular user in warning period
          mockFetch.mockResolvedValueOnce({
            json: async () => ({
              expired: false,
              paid: false, // Regular trial user
              daysLeft,
            }),
            ok: true,
          });

          const TestComponent = () => (
            <TrialGuard>
              <div>Dashboard Content</div>
            </TrialGuard>
          );

          const { unmount } = render(<TestComponent />);

          await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
          });

          // Expected baseline behavior: Dashboard content renders
          await waitFor(() => {
            expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
          });

          // Expected baseline behavior: Trial warning banner appears
          await waitFor(() => {
            expect(screen.getByText(/Your free trial ends in/i)).toBeInTheDocument();
            expect(screen.getByText(new RegExp(`${daysLeft} day${daysLeft !== 1 ? 's' : ''}`))).toBeInTheDocument();
          });

          unmount();
        }
      ),
      { numRuns: 7 } // Test all values 1-7
    );
  });

  /**
   * Property 3.4 (extended): No Warning Banner for >7 Days
   * 
   * Regular users with >7 days remaining should NOT see the warning banner.
   * This tests the upper boundary of the warning threshold.
   */
  it('Preservation 3.4 (extended): Regular users with >7 days do NOT see warning banner', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 8, max: 14 }), // Above warning threshold
        async (daysLeft) => {
          // Reset mocks for each iteration
          vi.clearAllMocks();
          sessionStorage.clear();
          (usePathname as any).mockReturnValue('/dashboard');

          // Simulate regular user with plenty of trial time
          mockFetch.mockResolvedValueOnce({
            json: async () => ({
              expired: false,
              paid: false,
              daysLeft,
            }),
            ok: true,
          });

          const TestComponent = () => (
            <TrialGuard>
              <div>Dashboard Content</div>
            </TrialGuard>
          );

          const { unmount } = render(<TestComponent />);

          await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
          });

          // Expected baseline behavior: Dashboard content renders
          await waitFor(() => {
            expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
          });

          // Expected baseline behavior: NO trial warning banner
          expect(screen.queryByText(/Your free trial ends in/i)).not.toBeInTheDocument();

          unmount();
        }
      ),
      { numRuns: 7 } // Test values 8-14
    );
  });

  /**
   * Property 3.5: Support Agent Portal Routing (Preservation)
   * 
   * Support agents navigating to /support portal should NOT have TrialGuard
   * interfere with their navigation. The component should skip trial checks
   * for this portal route.
   * 
   * Note: This tests routing preservation, not admin trial bypass.
   * Support agents use the /support route, which should bypass TrialGuard entirely.
   */
  it('Preservation 3.5: Support agents on /support route bypass TrialGuard checks', async () => {
    // Simulate support portal route
    (usePathname as any).mockReturnValue('/support');

    // Note: For portal routes, TrialGuard should skip ALL trial checks
    // We don't even expect a fetch call if the early exit works correctly
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true, // Support agent has admin bypass
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Support Portal Content</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Wait for component to render
    await waitFor(() => {
      expect(screen.getByText('Support Portal Content')).toBeInTheDocument();
    });

    // Expected baseline behavior: No redirects for portal routes
    expect(mockRouter.replace).not.toHaveBeenCalled();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  /**
   * Property 3.6: Admin User Portal Routing (Preservation)
   * 
   * Admin users navigating to /admin/dashboard should NOT have TrialGuard
   * interfere with their navigation. The component should skip trial checks
   * for this portal route.
   */
  it('Preservation 3.6: Admin users on /admin route bypass TrialGuard checks', async () => {
    // Simulate admin portal route
    (usePathname as any).mockReturnValue('/admin/dashboard');

    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true, // Admin user has admin bypass
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Admin Portal Content</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Wait for component to render
    await waitFor(() => {
      expect(screen.getByText('Admin Portal Content')).toBeInTheDocument();
    });

    // Expected baseline behavior: No redirects for portal routes
    expect(mockRouter.replace).not.toHaveBeenCalled();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  /**
   * Property: SessionStorage Cache Behavior (Preservation)
   * 
   * The TrialGuard component caches trial status in sessionStorage for 5 minutes.
   * For regular users, this caching behavior must be preserved.
   * 
   * This test verifies that cached data is respected within the 5-minute window
   * for regular users, avoiding unnecessary API calls.
   */
  it('Preservation: Regular users benefit from sessionStorage cache within 5-minute window', async () => {
    // Simulate cached trial status for regular user
    const cachedData = {
      expired: false,
      paid: false,
      daysLeft: 10,
    };
    sessionStorage.setItem('trial_status', JSON.stringify(cachedData));
    sessionStorage.setItem('trial_status_time', Date.now().toString());

    const TestComponent = () => (
      <TrialGuard>
        <div>Cached Dashboard</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Expected baseline behavior: Component uses cache, no fetch call
    await waitFor(() => {
      expect(screen.getByText('Cached Dashboard')).toBeInTheDocument();
    });

    // Expected baseline behavior: No API call made (cache is used)
    expect(mockFetch).not.toHaveBeenCalled();

    // Expected baseline behavior: No redirect
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  /**
   * Property: Expired Cache Forces Fresh Fetch (Preservation)
   * 
   * When the cache is older than 5 minutes, regular users should get a fresh
   * trial status check. This ensures trial expiration is enforced timely.
   */
  it('Preservation: Regular users get fresh trial check when cache expires', async () => {
    // Simulate stale cache (older than 5 minutes)
    const staleData = {
      expired: false,
      paid: false,
      daysLeft: 10,
    };
    const fiveMinutesAgo = Date.now() - (5 * 60 * 1000 + 1000); // 5 min + 1 sec
    sessionStorage.setItem('trial_status', JSON.stringify(staleData));
    sessionStorage.setItem('trial_status_time', fiveMinutesAgo.toString());

    // Mock fresh API response
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: false,
        daysLeft: 9, // One day passed
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Fresh Dashboard</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Expected baseline behavior: Fresh fetch is made
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
    });

    // Expected baseline behavior: Dashboard renders
    await waitFor(() => {
      expect(screen.getByText('Fresh Dashboard')).toBeInTheDocument();
    });

    // Expected baseline behavior: No redirect for active trial
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  /**
   * Property: Trial-Expired Page Bypass (Preservation)
   * 
   * The TrialGuard component should NOT perform trial checks when the user
   * is already on the /trial-expired page. This prevents infinite redirect loops.
   */
  it('Preservation: TrialGuard skips checks on /trial-expired page', async () => {
    // Simulate user on trial-expired page
    (usePathname as any).mockReturnValue('/trial-expired');

    const TestComponent = () => (
      <TrialGuard>
        <div>Trial Expired Content</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Expected baseline behavior: Component renders immediately
    await waitFor(() => {
      expect(screen.getByText('Trial Expired Content')).toBeInTheDocument();
    });

    // Expected baseline behavior: No API call
    expect(mockFetch).not.toHaveBeenCalled();

    // Expected baseline behavior: No redirect
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  /**
   * Property: Comprehensive Trial State Coverage (Preservation)
   * 
   * Generate random trial states and verify that regular users always get
   * appropriate trial enforcement. This property-based test provides broader
   * coverage across the entire trial state space.
   */
  it('Preservation: Comprehensive regular user trial enforcement across all states', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          expired: fc.boolean(),
          daysLeft: fc.integer({ min: 0, max: 14 }),
          paid: fc.constant(false), // Always false for regular users
        }),
        async (trialStatus) => {
          // Reset for each iteration
          vi.clearAllMocks();
          sessionStorage.clear();
          (usePathname as any).mockReturnValue('/dashboard');

          mockFetch.mockResolvedValueOnce({
            json: async () => trialStatus,
            ok: true,
          });

          const TestComponent = () => (
            <TrialGuard>
              <div>Dashboard Content</div>
            </TrialGuard>
          );

          const { unmount } = render(<TestComponent />);

          await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
          });

          // Verify expected behavior based on trial status
          if (trialStatus.expired) {
            // Expected: Redirect to trial-expired
            expect(mockRouter.replace).toHaveBeenCalledWith('/trial-expired');
            expect(screen.queryByText('Dashboard Content')).not.toBeInTheDocument();
          } else {
            // Expected: Dashboard renders
            await waitFor(() => {
              expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
            });
            expect(mockRouter.replace).not.toHaveBeenCalledWith('/trial-expired');

            // Check banner display logic
            if (trialStatus.daysLeft <= 7 && trialStatus.daysLeft > 0) {
              // Expected: Warning banner appears
              await waitFor(() => {
                expect(screen.getByText(/Your free trial ends in/i)).toBeInTheDocument();
              });
            } else {
              // Expected: No warning banner
              expect(screen.queryByText(/Your free trial ends in/i)).not.toBeInTheDocument();
            }
          }

          unmount();
        }
      ),
      { numRuns: 50 } // Comprehensive coverage
    );
  });
});
