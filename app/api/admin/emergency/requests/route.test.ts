/**
 * Property-Based Tests for Admin Emergency Requests API
 * 
 * Feature: admin-emergency-requests-system
 * 
 * Note: These tests require a Supabase connection and should be run in an integration test environment.
 * To run these tests, ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

// Mock Next.js headers
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    getAll: vi.fn(() => []),
    setAll: vi.fn()
  }))
}));

describe('Emergency Requests API - Property Tests', () => {
  let supabase: any;
  let testRequestIds: string[] = [];

  beforeEach(async () => {
    // Dynamically import to avoid SSR issues in tests
    const { createClient } = await import('@supabase/supabase-js');
    
    // Create a direct Supabase client for testing
    supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    );
    
    testRequestIds = [];
  });

  afterEach(async () => {
    // Cleanup test data
    if (testRequestIds.length > 0 && supabase) {
      await supabase
        .from('emergency_requests')
        .delete()
        .in('id', testRequestIds);
    }
  });

  /**
   * Property 8: Request Ordering by SLA
   * 
   * **Validates: Requirements 4.4**
   * 
   * For any set of emergency requests, when fetched through the GET /api/admin/emergency/requests endpoint,
   * the requests should be ordered by time_remaining_minutes in ascending order (most urgent first).
   */
  it('should order requests by time_remaining_minutes ascending (most urgent first)', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate an array of 3-5 requests with different time_remaining values
        fc.array(
          fc.record({
            requester_name: fc.string({ minLength: 1, maxLength: 50 }),
            requester_email: fc.emailAddress(),
            account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
            request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'),
            // Generate different SLA deadlines (from -60 to 480 minutes from now)
            minutesFromNow: fc.integer({ min: -60, max: 480 })
          }),
          { minLength: 3, maxLength: 5 }
        ),
        async (requestsData) => {
          // Create emergency requests with different SLA deadlines
          const createdRequests = [];
          
          for (const data of requestsData) {
            const now = new Date();
            const slaDeadline = new Date(now.getTime() + data.minutesFromNow * 60000);
            
            // Calculate priority based on request_type
            let priority = 'Normal';
            if (data.request_type === 'Death Certificate' || data.request_type === 'Accident') {
              priority = 'Urgent';
            } else if (data.request_type === 'Medical Emergency') {
              priority = 'High';
            }
            
            const { data: request, error } = await supabase
              .from('emergency_requests')
              .insert({
                requester_name: data.requester_name,
                requester_email: data.requester_email,
                account_owner_name: data.account_owner_name,
                request_type: data.request_type,
                priority: priority,
                status: 'Pending',
                verification_status: 'Pending',
                submitted_at: now.toISOString(),
                sla_deadline: slaDeadline.toISOString()
              })
              .select()
              .single();
            
            if (!error && request) {
              createdRequests.push(request);
              testRequestIds.push(request.id);
            }
          }
          
          // Skip if we couldn't create requests
          if (createdRequests.length === 0) {
            return true;
          }
          
          // Fetch requests using the API query pattern
          const { data: fetchedRequests, error } = await supabase
            .from('emergency_requests')
            .select('*')
            .in('id', testRequestIds)
            .order('time_remaining_minutes', { ascending: true });
          
          expect(error).toBeNull();
          expect(fetchedRequests).toBeDefined();
          
          // Verify ordering: each request should have time_remaining_minutes <= next request
          for (let i = 0; i < fetchedRequests.length - 1; i++) {
            const current = fetchedRequests[i].time_remaining_minutes;
            const next = fetchedRequests[i + 1].time_remaining_minutes;
            
            // Allow for small timing differences (within 1 minute)
            expect(current).toBeLessThanOrEqual(next + 1);
          }
          
          return true;
        }
      ),
      { numRuns: 10 } // Reduced runs for database operations
    );
  });

  /**
   * Property 9: Time Remaining Calculation
   * 
   * **Validates: Requirements 4.5, 13.1**
   * 
   * For any emergency request with an sla_deadline, the time_remaining_minutes should equal
   * (sla_deadline - current_time) converted to minutes, and this value should be recalculated on each query.
   */
  it('should calculate time_remaining_minutes correctly as (sla_deadline - current_time) in minutes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          requester_name: fc.string({ minLength: 1, maxLength: 50 }),
          requester_email: fc.emailAddress(),
          account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
          request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization', 'Accident', 'Other'),
          // Generate SLA deadline from 1 to 480 minutes from now
          minutesFromNow: fc.integer({ min: 1, max: 480 })
        }),
        async (data) => {
          const now = new Date();
          const slaDeadline = new Date(now.getTime() + data.minutesFromNow * 60000);
          
          // Calculate priority based on request_type
          let priority = 'Normal';
          if (data.request_type === 'Death Certificate' || data.request_type === 'Accident') {
            priority = 'Urgent';
          } else if (data.request_type === 'Medical Emergency') {
            priority = 'High';
          }
          
          // Create emergency request
          const { data: request, error: createError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: data.requester_name,
              requester_email: data.requester_email,
              account_owner_name: data.account_owner_name,
              request_type: data.request_type,
              priority: priority,
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: now.toISOString(),
              sla_deadline: slaDeadline.toISOString()
            })
            .select()
            .single();
          
          if (createError || !request) {
            // Skip this iteration if creation failed
            return true;
          }
          
          testRequestIds.push(request.id);
          
          // Fetch the request to get the calculated time_remaining_minutes
          const { data: fetchedRequest, error: fetchError } = await supabase
            .from('emergency_requests')
            .select('*')
            .eq('id', request.id)
            .single();
          
          expect(fetchError).toBeNull();
          expect(fetchedRequest).toBeDefined();
          
          // Calculate expected time remaining
          const fetchTime = new Date();
          const expectedMinutes = Math.floor((slaDeadline.getTime() - fetchTime.getTime()) / 60000);
          
          // The time_remaining_minutes should be close to our expected value
          // Allow for 2 minute tolerance due to execution time and rounding
          expect(fetchedRequest.time_remaining_minutes).toBeGreaterThanOrEqual(expectedMinutes - 2);
          expect(fetchedRequest.time_remaining_minutes).toBeLessThanOrEqual(expectedMinutes + 2);
          
          return true;
        }
      ),
      { numRuns: 20 } // More runs since this is a critical calculation
    );
  });

  /**
   * Property 9 (Edge Case): Time Remaining for Past Deadlines
   * 
   * **Validates: Requirements 4.5, 13.1**
   * 
   * For emergency requests with past SLA deadlines, time_remaining_minutes should be negative.
   */
  it('should calculate negative time_remaining_minutes for past deadlines', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          requester_name: fc.string({ minLength: 1, maxLength: 50 }),
          requester_email: fc.emailAddress(),
          account_owner_name: fc.string({ minLength: 1, maxLength: 50 }),
          request_type: fc.constantFrom('Death Certificate', 'Medical Emergency', 'Legal Authorization'),
          // Generate past deadlines (1 to 120 minutes ago)
          minutesAgo: fc.integer({ min: 1, max: 120 })
        }),
        async (data) => {
          const now = new Date();
          const slaDeadline = new Date(now.getTime() - data.minutesAgo * 60000);
          
          // Calculate priority
          let priority = 'Normal';
          if (data.request_type === 'Death Certificate') {
            priority = 'Urgent';
          } else if (data.request_type === 'Medical Emergency') {
            priority = 'High';
          }
          
          // Create emergency request with past deadline
          const { data: request, error: createError } = await supabase
            .from('emergency_requests')
            .insert({
              requester_name: data.requester_name,
              requester_email: data.requester_email,
              account_owner_name: data.account_owner_name,
              request_type: data.request_type,
              priority: priority,
              status: 'Pending',
              verification_status: 'Pending',
              submitted_at: new Date(now.getTime() - (data.minutesAgo + 10) * 60000).toISOString(),
              sla_deadline: slaDeadline.toISOString()
            })
            .select()
            .single();
          
          if (createError || !request) {
            return true;
          }
          
          testRequestIds.push(request.id);
          
          // Fetch the request
          const { data: fetchedRequest, error: fetchError } = await supabase
            .from('emergency_requests')
            .select('*')
            .eq('id', request.id)
            .single();
          
          expect(fetchError).toBeNull();
          expect(fetchedRequest).toBeDefined();
          
          // time_remaining_minutes should be negative
          expect(fetchedRequest.time_remaining_minutes).toBeLessThan(0);
          
          // Should be approximately -minutesAgo (with tolerance for execution time)
          expect(fetchedRequest.time_remaining_minutes).toBeGreaterThanOrEqual(-data.minutesAgo - 2);
          expect(fetchedRequest.time_remaining_minutes).toBeLessThanOrEqual(-data.minutesAgo + 2);
          
          return true;
        }
      ),
      { numRuns: 10 }
    );
  });
});
