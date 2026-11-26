/**
 * Feature: admin-emergency-requests-system
 * Property 3: Email Communication Round Trip
 *
 * For any emergency request and admin-composed email message, when an admin sends an email
 * through the communication modal, the system should call sendMail with the correct recipient
 * (requester_email), subject, and message content, and if successful, should create a
 * corresponding record in emergency_communications with matching details.
 *
 * **Validates: Requirements 7.1, 7.2, 7.3, 7.5**
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as fc from 'fast-check'

// ---------------------------------------------------------------------------
// Mock Supabase client and sendMail for property testing
// ---------------------------------------------------------------------------

// In-memory stores for test data
const emergencyRequestsStore: Record<string, any> = {}
const emergencyCommunicationsStore: any[] = []
const adminAuditLogsStore: any[] = []
const sentEmails: any[] = []

// Mock sendMail function
const mockSendMail = vi.fn(async ({ to, subject, html }: any) => {
  sentEmails.push({ to, subject, html, sentAt: new Date().toISOString() })
  return { messageId: `msg_${Math.random().toString(36).slice(2)}` }
})

// Mock Supabase client
const createMockSupabaseClient = () => {
  return {
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: { id: 'test-admin-id', email: 'admin@example.com' } },
        error: null,
      })),
    },
    from: (table: string) => {
      if (table === 'emergency_requests') {
        return {
          insert: vi.fn(async (data: any) => {
            const id = `req_${Math.random().toString(36).slice(2)}`
            const record = {
              id,
              status: 'Pending',
              verification_status: 'Pending',
              priority: 'Normal',
              ...data,
            }
            emergencyRequestsStore[id] = record
            return { data: record, error: null }
          }),
          select: vi.fn(() => ({
            eq: vi.fn((field: string, value: any) => ({
              single: vi.fn(async () => {
                const record = emergencyRequestsStore[value]
                return record
                  ? { data: record, error: null }
                  : { data: null, error: { message: 'Record not found' } }
              }),
            })),
          })),
        }
      } else if (table === 'emergency_communications') {
        return {
          insert: vi.fn(async (data: any) => {
            const id = `comm_${Math.random().toString(36).slice(2)}`
            const record = { id, created_at: new Date().toISOString(), ...data }
            emergencyCommunicationsStore.push(record)
            return { data: record, error: null }
          }),
          select: vi.fn(() => ({
            eq: vi.fn((field: string, value: any) => ({
              eq: vi.fn((field2: string, value2: any) => ({
                single: vi.fn(async () => {
                  const comm = emergencyCommunicationsStore.find(
                    c => c[field] === value && c[field2] === value2
                  )
                  return comm
                    ? { data: comm, error: null }
                    : { data: null, error: { message: 'Communication not found' } }
                }),
              })),
            })),
          })),
        }
      } else if (table === 'admin_audit_logs') {
        return {
          insert: vi.fn(async (data: any) => {
            const id = `audit_${Math.random().toString(36).slice(2)}`
            const record = { id, created_at: new Date().toISOString(), ...data }
            adminAuditLogsStore.push(record)
            return { data: record, error: null }
          }),
        }
      } else if (table === 'admin_user_roles') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn(async () => ({
                  data: {
                    user_id: 'test-admin-id',
                    status: 'active',
                    admin_roles: {
                      permissions: { emergency: ['write'] }
                    }
                  },
                  error: null
                })),
              })),
            })),
          })),
        }
      }
      throw new Error(`Unknown table: ${table}`)
    },
  }
}

// Mock the communicate endpoint logic for email
async function sendEmailCommunication(
  supabase: any,
  sendMail: any,
  requestId: string,
  recipient: string,
  subject: string,
  message: string
) {
  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Unauthorized')
  }

  // Check authorization
  const { data: adminRole } = await supabase
    .from('admin_user_roles')
    .select('*, admin_roles!inner(permissions)')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single()

  if (!adminRole) {
    throw new Error('Forbidden')
  }

  // Verify the emergency request exists
  const { data: emergencyRequest, error: requestError } = await supabase
    .from('emergency_requests')
    .select('*')
    .eq('id', requestId)
    .single()

  if (requestError || !emergencyRequest) {
    throw new Error('Emergency request not found')
  }

  // Send email
  await sendMail({
    to: recipient,
    subject,
    html: `
      <!DOCTYPE html>
      <html>
        <body>
          <div>${message.replace(/\n/g, '<br>')}</div>
          <p>Request ID: ${requestId}</p>
        </body>
      </html>
    `,
  })

  // Log communication in database
  const { data: communication, error: commError } = await supabase
    .from('emergency_communica