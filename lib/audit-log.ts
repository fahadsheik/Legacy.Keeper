import { createServiceClient } from '@/utils/supabase/server'

/**
 * Audit log entry parameters
 */
export interface AuditLogParams {
  admin_id: string | null  // null for system actions
  action: string
  resource_type: string
  resource_id: string
  details?: Record<string, any>
  ip_address?: string | null
  user_agent?: string | null
}

/**
 * Creates an audit log entry in the admin_audit_logs table.
 * 
 * This function uses the service role client to bypass RLS policies,
 * as audit logs should be created regardless of the admin's permissions.
 * 
 * @param params - Audit log parameters
 * @returns Promise<{ success: boolean; error?: string }>
 */
export async function createAuditLog(params: AuditLogParams): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createServiceClient()

    const { error } = await supabase
      .from('admin_audit_logs')
      .insert({
        admin_id: params.admin_id,
        action: params.action,
        resource_type: params.resource_type,
        resource_id: params.resource_id,
        details: params.details || {},
        ip_address: params.ip_address || null,
        user_agent: params.user_agent || null,
      })

    if (error) {
      console.error('Failed to create audit log:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error('Unexpected error creating audit log:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

/**
 * Helper function to extract IP address from Next.js request headers
 */
export function getIpAddress(request: Request): string | null {
  const headers = request.headers
  
  // Check common headers for IP address
  const forwardedFor = headers.get('x-forwarded-for')
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwardedFor.split(',')[0].trim()
  }
  
  const realIp = headers.get('x-real-ip')
  if (realIp) {
    return realIp
  }
  
  return null
}

/**
 * Helper function to extract user agent from Next.js request headers
 */
export function getUserAgent(request: Request): string | null {
  return request.headers.get('user-agent')
}
