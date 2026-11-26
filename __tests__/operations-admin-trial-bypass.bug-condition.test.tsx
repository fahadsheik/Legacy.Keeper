/**
 * Bug Condition Exploration Test - Operations/Admin Trial Bypass & Routing
 * 
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5**
 * 
 * CRITICAL: This test MUST FAIL on unfixed code - failure confirms bugs exist.
 * DO NOT attempt to fix the test or code when it fails.
 * 
 * This test surfaces counterexamples demonstrating:
 * 1. Trial Bypass Bug: Staff users with active admin_user_roles incorrectly see trial expiration messages
 * 2. Operations Routing Bug: Operations managers redirected to /dashboard instead of /operations
 * 
 * Expected behavior (encoded in assertions):
 * - Operations managers should bypass all trial checks (no messages, no redirects)
 * - Support agents should bypass all trial checks
 * - Admin users should bypass all trial checks
 * - Operations managers should navigate successfully to /operations without redirection
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { TrialGuard } from '@/components/dashboard/trial-guard';
import { useRouter, usePathname } from 'next/navigation';
import React from 'react';

// Mock Next.js navigation hooks
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(),
}));

describe('Bug Condition Exploration: Operations/Admin Trial Bypass & Routing', () => {
  let mockRouter: any;
  let mockFetch: any;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();
    
    // Setup router mock
    mockRouter = {
      push: vi.fn(),
      replace: vi.fn(),
    };
    (useRouter as any).mockReturnValue(mockRouter);
    (usePathname as any).mockReturnValue('/dashboard');

    // Clear sessionStorage
    sessionStorage.clear();

    // Setup global fetch mock
    mockFetch = vi.fn();
    global.fetch = mockFetch;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Bug Condition 1.1: Operations Manager Trial Bypass
   * 
   * isBugCondition_Trial where:
   * - userRole = 'Operations Manager'
   * - activeAdminRoleExists(userId) = true
   * - trialExpirationMessageDisplayed() = true (BUG - should be false)
   * 
   * Expected: trial-status returns { expired: false, paid: true }
   * Actual Bug: TrialGuard still triggers trial expiration flow
   */
  it('BUG 1.1: Operations manager sees trial expiration despite paid: true flag', async () => {
    // Simulate operations manager with admin_user_roles entry
    // trial-status endpoint correctly returns paid: true
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true, // Backend correctly identifies as staff user
        daysLeft: null,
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

    // Expected behavior: No redirect to /trial-expired
    // Bug: TrialGuard may still redirect despite paid: true
    expect(mockRouter.replace).not.toHaveBeenCalledWith('/trial-expired');
    
    // Expected behavior: Dashboard content should render
    await waitFor(() => {
      expect(screen.getByText('Dashboard Content')).toBeInTheDocument();
    });

    // Expected behavior: No trial warning banner should appear for paid users
    expect(screen.queryByText(/Your free trial ends in/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Subscribe now for/i)).not.toBeInTheDocument();
  });

  /**
   * Bug Condition 1.2 & 1.3: Support Agent and Admin User Trial Bypass
   * 
   * isBugCondition_Trial where:
   * - userRole IN ['Support Agent', 'Super Admin', 'Admin']
   * - activeAdminRoleExists(userId) = true
   * - Expected: No trial enforcement
   * 
   * Bug manifestation: trial checks may still occur
   */
  it('BUG 1.2, 1.3: Support agents and admins bypass trial checks with paid: true', async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true, // Staff user bypass
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Staff Portal Content</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/trial-status');
    });

    // Expected: No redirect for staff users
    expect(mockRouter.replace).not.toHaveBeenCalledWith('/trial-expired');
    
    // Expected: Content renders without trial checks
    await waitFor(() => {
      expect(screen.getByText('Staff Portal Content')).toBeInTheDocument();
    });

    // Expected: No trial banner for staff users
    expect(screen.queryByText(/Your free trial ends in/i)).not.toBeInTheDocument();
  });

  /**
   * Bug Condition 1.4: Staff Users Redirected to /trial-expired
   * 
   * Even when trial-status returns { expired: false, paid: true },
   * the TrialGuard may cache stale data or misinterpret the response,
   * leading to incorrect /trial-expired redirects.
   */
  it('BUG 1.4: Staff users are NOT redirected to /trial-expired despite active admin roles', async () => {
    // Simulate cached stale trial data (from before admin role was assigned)
    sessionStorage.setItem('trial_status', JSON.stringify({
      expired: true, // Stale data showing expired
      paid: false,
      daysLeft: 0,
    }));
    sessionStorage.setItem('trial_status_time', Date.now().toString());

    // Fresh fetch should return paid: true
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true,
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Admin Content</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Expected: Should use cached data initially (within 5 min window)
    // Bug: Cached stale data may cause redirect even though user is now admin
    
    // Wait to ensure component has processed
    await waitFor(() => {
      // Expected: No redirect even with stale cache (should respect paid: true from fresh fetch)
      expect(mockRouter.replace).not.toHaveBeenCalledWith('/trial-expired');
    }, { timeout: 3000 });

    // If cached data is respected too strictly, redirect may occur (BUG)
    // Expected behavior: Cache should be invalidated or paid flag should override
  });

  /**
   * Bug Condition 1.5: Operations Routing Bug
   * 
   * isBugCondition_Routing where:
   * - userRole = 'Operations Manager'
   * - intendedDestination = '/operations'
   * - actualDestination = '/dashboard' (BUG)
   * 
   * Expected: Operations managers navigate to /operations successfully
   * Bug: TrialGuard intercepts and redirects to /dashboard
   */
  it('BUG 1.5: Operations manager navigating to /operations is NOT intercepted by TrialGuard', async () => {
    // Simulate operations manager landing on /operations route
    (usePathname as any).mockReturnValue('/operations');

    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true,
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Operations Portal</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Expected behavior: TrialGuard should skip trial checks for /operations route
    // Bug: TrialGuard may perform trial check and redirect despite portal route
    
    await waitFor(() => {
      // Expected: Content renders immediately without trial check for portal routes
      expect(screen.getByText('Operations Portal')).toBeInTheDocument();
    });

    // Expected: No redirect away from operations portal
    expect(mockRouter.replace).not.toHaveBeenCalled();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  /**
   * Bug Condition: SessionStorage Cache Interference
   * 
   * The TrialGuard component caches trial status for 5 minutes.
   * If a user gains admin_user_roles during an active session,
   * the cached data may show them as a regular trial user.
   * 
   * Expected: Fresh fetch should respect paid: true flag
   * Bug: Cache may take precedence over fresh admin status
   */
  it('BUG: Cached trial data causes incorrect enforcement even after admin role assignment', async () => {
    // Simulate user was regular trial user (7 days left)
    sessionStorage.setItem('trial_status', JSON.stringify({
      expired: false,
      paid: false,
      daysLeft: 7,
    }));
    sessionStorage.setItem('trial_status_time', Date.now().toString());

    // User now has admin role - fresh API should return paid: true
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true, // User is now admin
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Admin Dashboard</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    // Bug: Component uses cached data (valid for 5 min) and shows trial banner
    // Expected: Should either fetch fresh data or respect paid: true when cache is read

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
    });

    // Expected: No trial warning banner for admin users
    // Bug: Banner may appear due to cached daysLeft: 7
    expect(screen.queryByText(/Your free trial ends in/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/7 day/i)).not.toBeInTheDocument();
  });

  /**
   * Bug Condition: Support and Admin Portal Routes
   * 
   * Verifies that support agents and regular admins also bypass TrialGuard
   * when accessing their respective portal routes.
   */
  it('BUG: Support agents on /support route bypass TrialGuard checks', async () => {
    (usePathname as any).mockReturnValue('/support');

    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true,
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Support Portal</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByText('Support Portal')).toBeInTheDocument();
    });

    // Expected: No redirects for portal routes
    expect(mockRouter.replace).not.toHaveBeenCalled();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('BUG: Admin users on /admin route bypass TrialGuard checks', async () => {
    (usePathname as any).mockReturnValue('/admin/dashboard');

    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        expired: false,
        paid: true,
        daysLeft: null,
      }),
      ok: true,
    });

    const TestComponent = () => (
      <TrialGuard>
        <div>Admin Dashboard</div>
      </TrialGuard>
    );

    render(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
    });

    // Expected: No redirects for portal routes
    expect(mockRouter.replace).not.toHaveBeenCalled();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});
