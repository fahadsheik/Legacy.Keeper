import { describe, it, expect, vi, beforeEach } from 'vitest'
import { notifyNomineesAboutFinanceUpdate } from '@/app/actions/nominee-notifications'
import * as internalNotifications from '@/app/actions/internal-notifications'
import * as mailer from '@/lib/mailer'
import * as pocketbaseClient from '@/lib/pocketbase/client'

// Mock dependencies
vi.mock('@/lib/pocketbase/client')
vi.mock('@/lib/mailer')
vi.mock('@/app/actions/internal-notifications', async () => {
  const actual = await vi.importActual('@/app/actions/internal-notifications')
  return {
    ...actual,
    getUserByEmail: vi.fn(),
    createInternalNotification: vi.fn(),
  }
})

describe('notifyNomineesAboutFinanceUpdate - Task 2.1', () => {
  let mockPb: any

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Setup mock PocketBase client with proper collection mocking
    const mockCollections: Record<string, any> = {}
    
    mockPb = {
      collection: vi.fn((name: string) => {
        if (!mockCollections[name]) {
          mockCollections[name] = {
            getOne: vi.fn(),
            getFullList: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
          }
        }
        return mockCollections[name]
      }),
    }
    
    vi.mocked(pocketbaseClient.getAuthenticatedPocketBase).mockResolvedValue(mockPb)
  })

  it('should create in-app notification for internal nominee', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockInternalNominee = {
      id: 'nominee1',
      name: 'Jane Smith',
      email: 'jane@example.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockInternalNominee])
    
    // Mock getUserByEmail to return internal user
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: true,
      userId: 'internal-user-123',
      user: { id: 'internal-user-123', email: 'jane@example.com', name: 'Jane Smith' },
    })
    
    // Mock createInternalNotification to return success
    vi.mocked(internalNotifications.createInternalNotification).mockResolvedValue({
      success: true,
      data: { id: 'notif123' },
    })

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert
    expect(internalNotifications.getUserByEmail).toHaveBeenCalledWith('jane@example.com')
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledWith({
      userId: 'internal-user-123',
      title: 'Debt/loan Added',
      message: 'John Doe has added a debt/loan titled "Car Loan"',
      type: 'access_granted',
      data: {
        itemType: 'debt/loan',
        itemTitle: 'Car Loan',
        action: 'added',
        category: 'Finance',
        viewUrl: '/dashboard/debts-loans',
        ownerName: 'John Doe',
      },
    })
    
    // Verify email was NOT sent
    expect(mailer.sendMail).not.toHaveBeenCalled()
  })

  it('should send email to external nominee', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockExternalNominee = {
      id: 'nominee2',
      name: 'Bob External',
      email: 'bob@external.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockExternalNominee])
    
    // Mock getUserByEmail to return external user (not found)
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: false,
      userId: null,
      user: null,
    })
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert
    expect(internalNotifications.getUserByEmail).toHaveBeenCalledWith('bob@external.com')
    expect(mailer.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'bob@external.com',
        subject: 'John Doe has added a debt/loan on Legacy Keeper',
      })
    )
    
    // Verify in-app notification was NOT created
    expect(internalNotifications.createInternalNotification).not.toHaveBeenCalled()
  })

  it('should handle mixed internal and external nominees', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Jane Internal',
        email: 'jane@internal.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob External',
        email: 'bob@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    // Mock getUserByEmail to return different results for each nominee
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-123',
        user: { id: 'internal-user-123', email: 'jane@internal.com' },
      })
      .mockResolvedValueOnce({
        exists: false,
        userId: null,
        user: null,
      })
    
    vi.mocked(internalNotifications.createInternalNotification).mockResolvedValue({
      success: true,
      data: { id: 'notif123' },
    })
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert
    expect(internalNotifications.getUserByEmail).toHaveBeenCalledTimes(2)
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledTimes(1)
    expect(mailer.sendMail).toHaveBeenCalledTimes(1)
  })

  it('should skip nominees without category access', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominee = {
      id: 'nominee1',
      name: 'Jane Smith',
      email: 'jane@example.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Family'], // Does not have Finance access
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockNominee])

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - no notifications should be sent
    expect(internalNotifications.getUserByEmail).not.toHaveBeenCalled()
    expect(internalNotifications.createInternalNotification).not.toHaveBeenCalled()
    expect(mailer.sendMail).not.toHaveBeenCalled()
  })

  it('should continue processing other nominees if one fails', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Jane Internal',
        email: 'jane@internal.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob Internal',
        email: 'bob@internal.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    // Mock getUserByEmail to return internal users
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-1',
        user: { id: 'internal-user-1', email: 'jane@internal.com' },
      })
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-2',
        user: { id: 'internal-user-2', email: 'bob@internal.com' },
      })
    
    // First notification fails, second succeeds
    vi.mocked(internalNotifications.createInternalNotification)
      .mockResolvedValueOnce({
        success: false,
        error: 'Database error',
      })
      .mockResolvedValueOnce({
        success: true,
        data: { id: 'notif123' },
      })

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - both notifications should be attempted
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledTimes(2)
  })

  it('should fallback to email when getUserByEmail throws an error (Task 5.1)', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominee = {
      id: 'nominee1',
      name: 'Jane Smith',
      email: 'jane@example.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockNominee])
    
    // Mock getUserByEmail to throw an error (database connection failure, etc.)
    vi.mocked(internalNotifications.getUserByEmail).mockRejectedValue(
      new Error('Database connection failed')
    )
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)
    
    const consoleErrorSpy = vi.spyOn(console, 'error')
    const consoleLogSpy = vi.spyOn(console, 'log')

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - should log error and treat as external (fallback to email)
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('❌ Error checking jane@example.com'),
      expect.any(Error)
    )
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('⚠ jane@example.com treated as EXTERNAL (fallback due to error)')
    )
    
    // Should send email as fallback
    expect(mailer.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'jane@example.com',
      })
    )
    
    // Should NOT create in-app notification
    expect(internalNotifications.createInternalNotification).not.toHaveBeenCalled()
  })

  it('should continue processing other nominees when getUserByEmail fails for one (Task 5.1)', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Jane Smith',
        email: 'jane@example.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob Jones',
        email: 'bob@example.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    // First getUserByEmail throws error, second succeeds with internal user
    vi.mocked(internalNotifications.getUserByEmail)
      .mockRejectedValueOnce(new Error('Database timeout'))
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-123',
        user: { id: 'internal-user-123', email: 'bob@example.com' },
      })
    
    vi.mocked(internalNotifications.createInternalNotification).mockResolvedValue({
      success: true,
      data: { id: 'notif123' },
    })
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - both nominees should be processed
    expect(internalNotifications.getUserByEmail).toHaveBeenCalledTimes(2)
    
    // First nominee should get email (fallback)
    expect(mailer.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'jane@example.com',
      })
    )
    
    // Second nominee should get in-app notification
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'internal-user-123',
      })
    )
  })

  it('should log error and NOT send fallback email when createInternalNotification fails (Task 5.2)', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockInternalNominee = {
      id: 'nominee1',
      name: 'Jane Smith',
      email: 'jane@example.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockInternalNominee])
    
    // Mock getUserByEmail to return internal user
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: true,
      userId: 'internal-user-123',
      user: { id: 'internal-user-123', email: 'jane@example.com', name: 'Jane Smith' },
    })
    
    // Mock createInternalNotification to return failure
    vi.mocked(internalNotifications.createInternalNotification).mockResolvedValue({
      success: false,
      error: 'Database connection failed',
    })
    
    const consoleErrorSpy = vi.spyOn(console, 'error')

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - should log error with user details
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('❌ Failed to create in-app notification for jane@example.com')
    )
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Error:'),
      'Database connection failed'
    )
    
    // Should NOT send fallback email (avoid duplicate notifications)
    expect(mailer.sendMail).not.toHaveBeenCalled()
  })

  it('should continue processing other nominees when createInternalNotification fails for one (Task 5.2)', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Jane Smith',
        email: 'jane@example.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob Jones',
        email: 'bob@example.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    // Both are internal users
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-1',
        user: { id: 'internal-user-1', email: 'jane@example.com' },
      })
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-2',
        user: { id: 'internal-user-2', email: 'bob@example.com' },
      })
    
    // First notification fails, second succeeds
    vi.mocked(internalNotifications.createInternalNotification)
      .mockResolvedValueOnce({
        success: false,
        error: 'Notification creation failed',
      })
      .mockResolvedValueOnce({
        success: true,
        data: { id: 'notif123' },
      })

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - both notifications should be attempted
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledTimes(2)
    
    // Verify both nominees were processed
    expect(internalNotifications.createInternalNotification).toHaveBeenNthCalledWith(1,
      expect.objectContaining({
        userId: 'internal-user-1',
      })
    )
    expect(internalNotifications.createInternalNotification).toHaveBeenNthCalledWith(2,
      expect.objectContaining({
        userId: 'internal-user-2',
      })
    )
    
    // Should NOT send any fallback emails
    expect(mailer.sendMail).not.toHaveBeenCalled()
  })
})

describe('notifyNomineesAboutFinanceUpdate - Task 3.1: External Nominee Email Logic', () => {
  let mockPb: any

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Setup mock PocketBase client with proper collection mocking
    const mockCollections: Record<string, any> = {}
    
    mockPb = {
      collection: vi.fn((name: string) => {
        if (!mockCollections[name]) {
          mockCollections[name] = {
            getOne: vi.fn(),
            getFullList: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
          }
        }
        return mockCollections[name]
      }),
    }
    
    vi.mocked(pocketbaseClient.getAuthenticatedPocketBase).mockResolvedValue(mockPb)
  })

  it('should preserve email content structure for external nominees', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockExternalNominee = {
      id: 'nominee1',
      name: 'Alice External',
      email: 'alice@external.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockExternalNominee])
    
    // Mock getUserByEmail to return external user
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: false,
      userId: null,
      user: null,
    })
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Home Insurance',
      itemType: 'insurance',
      action: 'updated',
      category: 'Finance',
      dashboardPath: '/dashboard/insurance',
    })

    // Assert - verify email structure matches requirements
    expect(mailer.sendMail).toHaveBeenCalledWith({
      to: 'alice@external.com',
      subject: 'John Doe has updated a insurance on Legacy Keeper',
      html: expect.stringContaining('Insurance Updated'),
      text: expect.stringContaining('John Doe has updated a insurance titled "Home Insurance"'),
    })
    
    // Verify email contains all required elements
    const emailCall = vi.mocked(mailer.sendMail).mock.calls[0][0]
    expect(emailCall.html).toContain('Alice External') // Nominee name
    expect(emailCall.html).toContain('Home Insurance') // Item title
    expect(emailCall.html).toContain('Finance') // Category
    expect(emailCall.html).toContain('/dashboard/insurance') // View link
    expect(emailCall.html).toContain('View Insurance') // CTA button
  })

  it('should log email sending success for external nominees', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockExternalNominee = {
      id: 'nominee1',
      name: 'Bob External',
      email: 'bob@external.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Financial Planning'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockExternalNominee])
    
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: false,
      userId: null,
      user: null,
    })
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)
    
    const consoleLogSpy = vi.spyOn(console, 'log')

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Last Will',
      itemType: 'will',
      action: 'added',
      category: 'Financial Planning',
      dashboardPath: '/dashboard/will',
    })

    // Assert - verify success logging
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('✅ Email sent successfully to bob@external.com')
    )
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Email notifications sent: 1')
    )
  })

  it('should log email sending failure for external nominees', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockExternalNominee = {
      id: 'nominee1',
      name: 'Charlie External',
      email: 'charlie@external.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockExternalNominee])
    
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: false,
      userId: null,
      user: null,
    })
    
    // Mock email sending failure
    const emailError = new Error('SMTP connection failed')
    vi.mocked(mailer.sendMail).mockRejectedValue(emailError)
    
    const consoleErrorSpy = vi.spyOn(console, 'error')

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - verify error logging
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('❌ Failed to notify charlie@external.com')
    )
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Error message:'),
      'SMTP connection failed'
    )
  })

  it('should use existing sendMail logic without modifications', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'Jane Smith', email: 'jane@example.com' }
    const mockExternalNominee = {
      id: 'nominee1',
      name: 'David External',
      email: 'david@external.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockExternalNominee])
    
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: false,
      userId: null,
      user: null,
    })
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Savings Account',
      itemType: 'deposit/investment',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/deposits-investments',
    })

    // Assert - verify sendMail is called with correct parameters
    expect(mailer.sendMail).toHaveBeenCalledTimes(1)
    expect(mailer.sendMail).toHaveBeenCalledWith({
      to: 'david@external.com',
      subject: expect.any(String),
      html: expect.any(String),
      text: expect.any(String),
    })
    
    // Verify no in-app notification was created
    expect(internalNotifications.createInternalNotification).not.toHaveBeenCalled()
  })

  it('should continue processing after email failure (resilience)', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Eve External',
        email: 'eve@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Frank External',
        email: 'frank@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValueOnce({ exists: false, userId: null, user: null })
      .mockResolvedValueOnce({ exists: false, userId: null, user: null })
    
    // First email fails, second succeeds
    vi.mocked(mailer.sendMail)
      .mockRejectedValueOnce(new Error('Email failed'))
      .mockResolvedValueOnce(undefined)

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - both emails should be attempted
    expect(mailer.sendMail).toHaveBeenCalledTimes(2)
  })
})

describe('notifyNomineesAboutFinanceUpdate - Task 5.3: Email Error Resilience', () => {
  let mockPb: any

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Setup mock PocketBase client with proper collection mocking
    const mockCollections: Record<string, any> = {}
    
    mockPb = {
      collection: vi.fn((name: string) => {
        if (!mockCollections[name]) {
          mockCollections[name] = {
            getOne: vi.fn(),
            getFullList: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
          }
        }
        return mockCollections[name]
      }),
    }
    
    vi.mocked(pocketbaseClient.getAuthenticatedPocketBase).mockResolvedValue(mockPb)
  })

  it('should not throw exceptions when email sending fails', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockExternalNominee = {
      id: 'nominee1',
      name: 'Alice External',
      email: 'alice@external.com',
      status: 'accepted',
      access_level: 'immediate',
      access_categories: ['Finance'],
    }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([mockExternalNominee])
    
    vi.mocked(internalNotifications.getUserByEmail).mockResolvedValue({
      exists: false,
      userId: null,
      user: null,
    })
    
    // Mock email sending to throw an error
    vi.mocked(mailer.sendMail).mockRejectedValue(new Error('SMTP server unavailable'))

    // Act & Assert - should not throw
    await expect(
      notifyNomineesAboutFinanceUpdate({
        userId: 'user123',
        itemTitle: 'Car Loan',
        itemType: 'debt/loan',
        action: 'added',
        category: 'Finance',
        dashboardPath: '/dashboard/debts-loans',
      })
    ).resolves.not.toThrow()
  })

  it('should log errors but continue processing when email fails', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Alice External',
        email: 'alice@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob External',
        email: 'bob@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee3',
        name: 'Charlie External',
        email: 'charlie@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    // All are external nominees
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValue({ exists: false, userId: null, user: null })
    
    // First and third emails fail, second succeeds
    vi.mocked(mailer.sendMail)
      .mockRejectedValueOnce(new Error('SMTP timeout'))
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('Invalid recipient'))
    
    const consoleErrorSpy = vi.spyOn(console, 'error')
    const consoleLogSpy = vi.spyOn(console, 'log')

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - all three emails should be attempted
    expect(mailer.sendMail).toHaveBeenCalledTimes(3)
    
    // Verify errors were logged for failed emails
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('❌ Failed to notify alice@external.com')
    )
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('❌ Failed to notify charlie@external.com')
    )
    
    // Verify success was logged for successful email
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('✅ Email sent successfully to bob@external.com')
    )
    
    // Verify summary shows partial success
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Email notifications sent: 1')
    )
  })

  it('should process mixed internal and external nominees even when email fails', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Alice Internal',
        email: 'alice@internal.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob External',
        email: 'bob@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee3',
        name: 'Charlie Internal',
        email: 'charlie@internal.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    // First and third are internal, second is external
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-1',
        user: { id: 'internal-user-1', email: 'alice@internal.com' },
      })
      .mockResolvedValueOnce({
        exists: false,
        userId: null,
        user: null,
      })
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-3',
        user: { id: 'internal-user-3', email: 'charlie@internal.com' },
      })
    
    // In-app notifications succeed
    vi.mocked(internalNotifications.createInternalNotification).mockResolvedValue({
      success: true,
      data: { id: 'notif123' },
    })
    
    // Email fails
    vi.mocked(mailer.sendMail).mockRejectedValue(new Error('Email service down'))

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - all nominees should be processed
    expect(internalNotifications.getUserByEmail).toHaveBeenCalledTimes(3)
    
    // Internal nominees should get in-app notifications
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledTimes(2)
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'internal-user-1' })
    )
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'internal-user-3' })
    )
    
    // External nominee should attempt email (even though it fails)
    expect(mailer.sendMail).toHaveBeenCalledTimes(1)
    expect(mailer.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'bob@external.com' })
    )
  })

  it('should complete successfully even when all emails fail', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    const mockNominees = [
      {
        id: 'nominee1',
        name: 'Alice External',
        email: 'alice@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob External',
        email: 'bob@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockNominees)
    
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValue({ exists: false, userId: null, user: null })
    
    // All emails fail
    vi.mocked(mailer.sendMail).mockRejectedValue(new Error('Email service completely down'))
    
    const consoleLogSpy = vi.spyOn(console, 'log')

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - function completes without throwing
    expect(mailer.sendMail).toHaveBeenCalledTimes(2)
    
    // Verify summary shows zero successful emails
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Email notifications sent: 0')
    )
    
    // Verify completion message is logged
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Notification process completed')
    )
  })
})

describe('notifyNomineesAboutFinanceUpdate - Task 6.2: Category Access Filtering', () => {
  let mockPb: any

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Setup mock PocketBase client with proper collection mocking
    const mockCollections: Record<string, any> = {}
    
    mockPb = {
      collection: vi.fn((name: string) => {
        if (!mockCollections[name]) {
          mockCollections[name] = {
            getOne: vi.fn(),
            getFullList: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
          }
        }
        return mockCollections[name]
      }),
    }
    
    vi.mocked(pocketbaseClient.getAuthenticatedPocketBase).mockResolvedValue(mockPb)
  })

  it('should not notify internal nominees without immediate access', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    
    // Mock getFullList to return empty array (nominees without immediate access are filtered by the query)
    // The query filter is: `user_id = "${config.userId}" && status = "accepted" && access_level = "immediate"`
    // So nominees with legacy_protocol access won't be returned
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([])

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - no notifications should be sent
    expect(internalNotifications.getUserByEmail).not.toHaveBeenCalled()
    expect(internalNotifications.createInternalNotification).not.toHaveBeenCalled()
    expect(mailer.sendMail).not.toHaveBeenCalled()
  })

  it('should not notify external nominees without immediate access', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    
    // Mock getFullList to return empty array (nominees without immediate access are filtered by the query)
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([])

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - no notifications should be sent
    expect(internalNotifications.getUserByEmail).not.toHaveBeenCalled()
    expect(internalNotifications.createInternalNotification).not.toHaveBeenCalled()
    expect(mailer.sendMail).not.toHaveBeenCalled()
  })

  it('should verify database query filters for immediate access only', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue([])

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - verify the query includes immediate access filter
    expect(mockPb.collection('nominees').getFullList).toHaveBeenCalledWith({
      filter: expect.stringContaining('access_level = "immediate"'),
    })
    
    // Verify the filter also includes user_id and status
    expect(mockPb.collection('nominees').getFullList).toHaveBeenCalledWith({
      filter: expect.stringContaining('user_id = "user123"'),
    })
    expect(mockPb.collection('nominees').getFullList).toHaveBeenCalledWith({
      filter: expect.stringContaining('status = "accepted"'),
    })
  })

  it('should only notify nominees with immediate access (mixed scenario)', async () => {
    // Arrange
    const mockUser = { id: 'user123', name: 'John Doe', email: 'john@example.com' }
    
    // Only nominees with immediate access are returned by the query
    const mockImmediateNominees = [
      {
        id: 'nominee1',
        name: 'Alice Internal',
        email: 'alice@internal.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
      {
        id: 'nominee2',
        name: 'Bob External',
        email: 'bob@external.com',
        status: 'accepted',
        access_level: 'immediate',
        access_categories: ['Finance'],
      },
    ]
    
    mockPb.collection('users').getOne.mockResolvedValue(mockUser)
    mockPb.collection('nominees').getFullList.mockResolvedValue(mockImmediateNominees)
    
    // Mock internal/external classification
    vi.mocked(internalNotifications.getUserByEmail)
      .mockResolvedValueOnce({
        exists: true,
        userId: 'internal-user-1',
        user: { id: 'internal-user-1', email: 'alice@internal.com' },
      })
      .mockResolvedValueOnce({
        exists: false,
        userId: null,
        user: null,
      })
    
    vi.mocked(internalNotifications.createInternalNotification).mockResolvedValue({
      success: true,
      data: { id: 'notif123' },
    })
    
    vi.mocked(mailer.sendMail).mockResolvedValue(undefined)

    // Act
    await notifyNomineesAboutFinanceUpdate({
      userId: 'user123',
      itemTitle: 'Car Loan',
      itemType: 'debt/loan',
      action: 'added',
      category: 'Finance',
      dashboardPath: '/dashboard/debts-loans',
    })

    // Assert - both immediate access nominees should be notified
    expect(internalNotifications.getUserByEmail).toHaveBeenCalledTimes(2)
    expect(internalNotifications.createInternalNotification).toHaveBeenCalledTimes(1) // Internal nominee
    expect(mailer.sendMail).toHaveBeenCalledTimes(1) // External nominee
  })
})
