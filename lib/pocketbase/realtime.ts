import { getPocketBase } from './client'

export type RealtimeEvent = 'create' | 'update' | 'delete'

export interface NotificationRecord {
  id: string
  user_id: string
  title: string
  message: string
  type: string
  data?: Record<string, unknown>
  is_read: boolean
  created: string
  updated: string
}

export interface RealtimeMessage {
  action: RealtimeEvent
  record: NotificationRecord
}

/**
 * Subscribe to real-time notification updates for the current user.
 *
 * Uses pb.collection('notifications').subscribe('*', callback) to receive
 * live create/update/delete events.
 *
 * Returns an unsubscribe function — call it to stop listening.
 *
 * Requirements: 8.4
 */
export async function subscribeToNotifications(
  userId: string,
  callback: (event: RealtimeMessage) => void
): Promise<() => void> {
  const pb = getPocketBase()

  const unsubscribe = await pb.collection('notifications').subscribe(
    '*',
    (e: RealtimeMessage) => {
      // Only forward events that belong to this user
      if (e.record?.user_id === userId) {
        callback(e)
      }
    }
  )

  return unsubscribe
}

/**
 * Unsubscribe from all real-time notification listeners.
 * Requirements: 8.4
 */
export async function unsubscribeFromNotifications(): Promise<void> {
  const pb = getPocketBase()
  await pb.collection('notifications').unsubscribe()
}
