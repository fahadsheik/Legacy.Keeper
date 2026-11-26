// SLA Monitoring and Classification Utilities

import { EmergencyRequest } from '@/types/emergency'

export type SLAStatus = 'Normal' | 'SLA Critical' | 'SLA Breached'

/**
 * Classifies an emergency request based on its time remaining
 * 
 * @param timeRemainingMinutes - The time remaining until SLA deadline in minutes
 * @returns The SLA status classification
 * 
 * Requirements: 13.2, 13.3
 */
export function classifySLAStatus(timeRemainingMinutes: number): SLAStatus {
  if (timeRemainingMinutes < 0) {
    return 'SLA Breached'
  }
  
  if (timeRemainingMinutes < 15) {
    return 'SLA Critical'
  }
  
  return 'Normal'
}

/**
 * Determines if a request is SLA Critical (< 15 minutes remaining)
 * 
 * @param request - The emergency request to check
 * @returns True if the request is SLA Critical
 */
export function isSLACritical(request: EmergencyRequest): boolean {
  return request.time_remaining_minutes < 15 && request.time_remaining_minutes >= 0
}

/**
 * Determines if a request has breached its SLA (< 0 minutes remaining)
 * 
 * @param request - The emergency request to check
 * @returns True if the request has breached its SLA
 */
export function isSLABreached(request: EmergencyRequest): boolean {
  return request.time_remaining_minutes < 0
}

/**
 * Gets the SLA status for a request
 * 
 * @param request - The emergency request to classify
 * @returns The SLA status classification
 */
export function getRequestSLAStatus(request: EmergencyRequest): SLAStatus {
  return classifySLAStatus(request.time_remaining_minutes)
}

/**
 * Filters requests by SLA status
 * 
 * @param requests - Array of emergency requests
 * @param status - The SLA status to filter by
 * @returns Filtered array of requests
 */
export function filterRequestsBySLAStatus(
  requests: EmergencyRequest[],
  status: SLAStatus
): EmergencyRequest[] {
  return requests.filter(request => getRequestSLAStatus(request) === status)
}

/**
 * Counts requests by SLA status
 * 
 * @param requests - Array of emergency requests
 * @returns Object with counts for each SLA status
 */
export function countRequestsBySLAStatus(requests: EmergencyRequest[]): {
  normal: number
  critical: number
  breached: number
} {
  return requests.reduce(
    (acc, request) => {
      const status = getRequestSLAStatus(request)
      if (status === 'SLA Breached') {
        acc.breached++
      } else if (status === 'SLA Critical') {
        acc.critical++
      } else {
        acc.normal++
      }
      return acc
    },
    { normal: 0, critical: 0, breached: 0 }
  )
}
