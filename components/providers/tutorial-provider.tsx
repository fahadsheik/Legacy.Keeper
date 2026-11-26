"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride'
import { getPocketBase } from "@/lib/pocketbase/client"
import { getUser } from "@/lib/pocketbase/auth"
import { useToast } from '@/hooks/use-toast'
import { enhancedTutorialSteps } from '../tutorial-content'
import { useTutorialAnalytics } from '../tutorial-analytics'

interface TutorialContextType {
  startTutorial: (route?: string) => void
  resetTutorial: (route: string) => void
  resetAllTutorials: () => void
  isTutorialCompleted: (route: string) => boolean
  tutorialPreferences: TutorialPreferences
  updateTutorialPreferences: (preferences: Partial<TutorialPreferences>) => void
  isLoading: boolean
}

interface TutorialPreferences {
  auto_start: boolean
  show_hints: boolean
  skip_completed: boolean
}

interface TutorialSettings {
  completed_tutorials: Record<string, boolean>
  tutorial_preferences: TutorialPreferences
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined)

// Tutorial steps configuration for each route - Enhanced version
const tutorialSteps: Record<string, Step[]> = {
  ...enhancedTutorialSteps,
  // Fallback to original steps for routes not yet enhanced
  '/dashboard/debts-loans': [
    {
      target: '.page-header',
      content: 'Manage all your debts and loans in one place. Track what you owe and what others owe you.',
      placement: 'bottom',
    },
    {
      target: '.add-debt-loan-btn',
      content: 'Add new debt or loan records here. Specify whether you gave or received the money.',
      placement: 'bottom',
    },
    {
      target: '.debt-loan-cards',
      content: 'Each card represents a debt or loan. Green indicates money you gave, blue indicates money you received.',
      placement: 'top',
    },
    {
      target: '.status-filter',
      content: 'Filter your debts and loans by status: Active, Completed, or Defaulted.',
      placement: 'left',
    },
  ],
  '/dashboard/deposits-investments': [
    {
      target: '.page-header',
      content: 'Track all your investments and deposits including banks, stocks, bonds, and digital assets.',
      placement: 'bottom',
    },
    {
      target: '.add-investment-btn',
      content: 'Add new investments or deposits. Choose from various types like Bank, Shares, Property, etc.',
      placement: 'bottom',
    },
    {
      target: '.investment-grid',
      content: 'Your investments are displayed as cards showing key information like amount, type, and returns.',
      placement: 'top',
    },
    {
      target: '.portfolio-summary',
      content: 'View your portfolio summary including total investments and expected returns.',
      placement: 'left',
    },
  ],
  '/dashboard/documents': [
    {
      target: '.page-header',
      content: 'Store and organize all your important documents securely in the cloud.',
      placement: 'bottom',
    },
    {
      target: '.upload-document-btn',
      content: 'Upload new documents here. Supported formats include PDF, images, and office documents.',
      placement: 'bottom',
    },
    {
      target: '.document-grid',
      content: 'Your documents are organized by type. Click on any document to view or download it.',
      placement: 'top',
    },
    {
      target: '.search-documents',
      content: 'Use the search function to quickly find specific documents by name or type.',
      placement: 'left',
    },
  ],
  '/dashboard/insurance': [
    {
      target: '.page-header',
      content: 'Manage all your insurance policies including life, health, auto, and property insurance.',
      placement: 'bottom',
    },
    {
      target: '.add-insurance-btn',
      content: 'Add new insurance policies with details like coverage amount, type, and duration.',
      placement: 'bottom',
    },
    {
      target: '.insurance-cards',
      content: 'Each card shows your insurance policy details. Different colors represent different insurance types.',
      placement: 'top',
    },
    {
      target: '.coverage-summary',
      content: 'View your total insurance coverage and policy distribution by type.',
      placement: 'left',
    },
  ],
  '/dashboard/health-records': [
    {
      target: '.page-header',
      content: 'Keep track of health records for you and your family members in one secure location.',
      placement: 'bottom',
    },
    {
      target: '.add-health-record-btn',
      content: 'Add health records for family members including medical conditions, allergies, and medications.',
      placement: 'bottom',
    },
    {
      target: '.family-members-list',
      content: 'Family members are listed here. Click on any member to view their detailed health information.',
      placement: 'top',
    },
    {
      target: '.emergency-contacts',
      content: 'Emergency contact information is displayed here for quick access during medical situations.',
      placement: 'left',
    },
  ],
  '/dashboard/family-vaults': [
    {
      target: '.page-header',
      content: 'Create secure family vaults to share important information with trusted family members.',
      placement: 'bottom',
    },
    {
      target: '.create-vault-btn',
      content: 'Create new family vaults and specify which family members can access them.',
      placement: 'bottom',
    },
    {
      target: '.vault-grid',
      content: 'Your family vaults are displayed here. Each vault can contain documents, messages, and other data.',
      placement: 'top',
    },
    {
      target: '.access-permissions',
      content: 'Manage who can access each vault and what level of permissions they have.',
      placement: 'left',
    },
  ],
  '/dashboard/digital-accounts': [
    {
      target: '.page-header',
      content: 'Manage all your digital accounts and subscriptions in one place for easy access and tracking.',
      placement: 'bottom',
    },
    {
      target: '.add-account-btn',
      content: 'Add new digital accounts or subscriptions with login details and payment information.',
      placement: 'bottom',
    },
    {
      target: '.accounts-tabs',
      content: 'Switch between Digital Accounts and Subscriptions tabs to view different types of services.',
      placement: 'top',
    },
    {
      target: '.subscription-alerts',
      content: 'Get alerts for upcoming subscription renewals and payment due dates.',
      placement: 'left',
    },
  ],
  '/dashboard/business-plans': [
    {
      target: '.page-header',
      content: 'Document your business ownership and succession plans for proper estate planning.',
      placement: 'bottom',
    },
    {
      target: '.add-business-btn',
      content: 'Add business ownership details including your stake, investment amount, and succession plans.',
      placement: 'bottom',
    },
    {
      target: '.business-cards',
      content: 'Your business interests are displayed as cards showing ownership percentage and investment details.',
      placement: 'top',
    },
    {
      target: '.succession-planning',
      content: 'Document succession plans to ensure smooth business transitions in the future.',
      placement: 'left',
    },
  ],
  '/dashboard/reminders': [
    {
      target: '.page-header',
      content: 'Set up reminders for important dates, payments, renewals, and other critical events.',
      placement: 'bottom',
    },
    {
      target: '.add-reminder-btn',
      content: 'Create new reminders with custom frequencies and notification preferences.',
      placement: 'bottom',
    },
    {
      target: '.reminder-calendar',
      content: 'View your reminders in calendar format to see upcoming events and deadlines.',
      placement: 'top',
    },
    {
      target: '.reminder-categories',
      content: 'Organize reminders by categories like payments, renewals, appointments, etc.',
      placement: 'left',
    },
  ],
  '/dashboard/requests': [
    {
      target: '.page-header',
      content: 'Send and receive financial requests for debts, investments, or loans with other users.',
      placement: 'bottom',
    },
    {
      target: '.create-request-btn',
      content: 'Create new financial requests specifying the amount, type, and recipient details.',
      placement: 'bottom',
    },
    {
      target: '.requests-tabs',
      content: 'Switch between Sent and Received tabs to view requests you\'ve made or received.',
      placement: 'top',
    },
    {
      target: '.request-status',
      content: 'Track request status: Pending (yellow), Approved (green), or Rejected (red).',
      placement: 'left',
    },
  ],
  '/dashboard/nominees': [
    {
      target: '.page-header',
      content: 'Manage your nominees who will have access to specific parts of your account when needed.',
      placement: 'bottom',
    },
    {
      target: '.add-nominee-btn',
      content: 'Add new nominees and specify which sections of your account they can access.',
      placement: 'bottom',
    },
    {
      target: '.nominee-cards',
      content: 'Each nominee card shows their access permissions and current status.',
      placement: 'top',
    },
    {
      target: '.access-categories',
      content: 'Define which categories (Finance, Family, etc.) each nominee can access.',
      placement: 'left',
    },
  ],
  '/dashboard/trustees': [
    {
      target: '.page-header',
      content: 'Manage trustees who can approve or oversee important account activities.',
      placement: 'bottom',
    },
    {
      target: '.add-trustee-btn',
      content: 'Add new trustees and define their approval responsibilities and authority levels.',
      placement: 'bottom',
    },
    {
      target: '.trustee-list',
      content: 'View all your trustees with their approval types and current status.',
      placement: 'top',
    },
    {
      target: '.approval-settings',
      content: 'Configure what actions require trustee approval and how many approvals are needed.',
      placement: 'left',
    },
  ],
  '/dashboard/settings': [
    {
      target: '.settings-tabs',
      content: 'Welcome to your account settings! Use these tabs to manage different aspects of your account.',
      placement: 'bottom',
    },
    {
      target: '.profile-section',
      content: 'Update your personal information, profile photo, and contact details here.',
      placement: 'right',
    },
    {
      target: '.notification-preferences',
      content: 'Customize how and when you receive notifications for different types of activities.',
      placement: 'right',
    },
    {
      target: '.security-settings',
      content: 'Manage your password, two-factor authentication, and other security features.',
      placement: 'right',
    },
    {
      target: '.privacy-controls',
      content: 'Control your data privacy settings and manage what information is shared.',
      placement: 'right',
    },
  ],
  '/dashboard/notifications': [
    {
      target: '.page-header',
      content: 'View and manage all your notifications in one centralized location.',
      placement: 'bottom',
    },
    {
      target: '.notification-filters',
      content: 'Filter notifications by type, status, or date to find what you\'re looking for.',
      placement: 'bottom',
    },
    {
      target: '.notification-list',
      content: 'All notifications are listed here. Unread notifications are highlighted for easy identification.',
      placement: 'top',
    },
    {
      target: '.bulk-actions',
      content: 'Use bulk actions to mark multiple notifications as read or clear them at once.',
      placement: 'left',
    },
  ],
  '/dashboard/audit-log': [
    {
      target: '.page-header',
      content: 'View a complete history of all activities and changes made to your account.',
      placement: 'bottom',
    },
    {
      target: '.log-filters',
      content: 'Filter the audit log by action type, date range, or status to find specific activities.',
      placement: 'bottom',
    },
    {
      target: '.audit-entries',
      content: 'Each entry shows what action was performed, when, and any relevant details.',
      placement: 'top',
    },
    {
      target: '.export-log',
      content: 'Export your audit log for compliance, record-keeping, or security review purposes.',
      placement: 'left',
    },
  ],
  '/dashboard/invitation-status': [
    {
      target: '.page-header',
      content: 'Track the status of all invitations sent to trustees and nominees.',
      placement: 'bottom',
    },
    {
      target: '.invitation-tabs',
      content: 'Switch between Trustees, Nominees, and Email Logs to view different types of invitations.',
      placement: 'bottom',
    },
    {
      target: '.invitation-table',
      content: 'View invitation details including status, sent date, and response information.',
      placement: 'top',
    },
    {
      target: '.resend-actions',
      content: 'Resend invitations that haven\'t been responded to or have expired.',
      placement: 'left',
    },
  ],
  '/dashboard/admin/affiliates': [
    {
      target: '.admin-header',
      content: 'Welcome to the Affiliate Management dashboard. Here you can manage all affiliate partners and their performance.',
      placement: 'bottom',
    },
    {
      target: '.affiliate-stats',
      content: 'View key affiliate program metrics including total affiliates, commissions, and performance data.',
      placement: 'bottom',
    },
    {
      target: '.affiliate-table',
      content: 'Manage individual affiliates, update their status, and process commission payouts.',
      placement: 'top',
    },
    {
      target: '.payout-actions',
      content: 'Approve and process commission payouts for eligible affiliates.',
      placement: 'left',
    },
  ],
  '/dashboard/admin/operations': [
    {
      target: '.admin-header',
      content: 'Operations Management dashboard for managing team members, tasks, and administrative functions.',
      placement: 'bottom',
    },
    {
      target: '.operations-tabs',
      content: 'Switch between Tasks, Team management, and Activity Log to manage different operational aspects.',
      placement: 'bottom',
    },
    {
      target: '.task-management',
      content: 'Create, assign, and track operational tasks for team members.',
      placement: 'top',
    },
    {
      target: '.role-assignment',
      content: 'Assign administrative roles and permissions to team members.',
      placement: 'left',
    },
  ],
  '/help': [
    {
      target: '.help-header',
      content: 'Welcome to the Help & Support center. Find answers to common questions and get assistance.',
      placement: 'bottom',
    },
    {
      target: '.faq-search',
      content: 'Search through our comprehensive FAQ database to find quick answers.',
      placement: 'bottom',
    },
    {
      target: '.faq-categories',
      content: 'Browse FAQ topics by category to find relevant information.',
      placement: 'top',
    },
    {
      target: '.contact-support',
      content: 'Can\'t find what you\'re looking for? Contact our support team directly.',
      placement: 'left',
    },
  ],
  '/tutorial-demo': [
    {
      target: '.page-header',
      content: 'This is a demo page showing how the tutorial system works with various UI elements.',
      placement: 'bottom',
    },
    {
      target: '.stats-overview',
      content: 'Statistics cards display key metrics and data points for quick overview.',
      placement: 'bottom',
    },
    {
      target: '.quick-actions',
      content: 'Quick action buttons provide easy access to common tasks and operations.',
      placement: 'bottom',
    },
    {
      target: '.data-table',
      content: 'Data tables show detailed information with search and filter capabilities.',
      placement: 'top',
    },
    {
      target: '.sidebar-content',
      content: 'Sidebar content includes recent activity, settings, and additional tools.',
      placement: 'left',
    },
    {
      target: '.settings-panel',
      content: 'Settings panels allow users to configure preferences and options.',
      placement: 'left',
    },
    {
      target: '.footer-actions',
      content: 'Footer actions provide save, cancel, and other primary actions.',
      placement: 'top',
    },
  ],
}

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const [tutorialSettings, setTutorialSettings] = useState<TutorialSettings>({
    completed_tutorials: {},
    tutorial_preferences: {
      auto_start: true,
      show_hints: true,
      skip_completed: true,
    },
  })
  const [isLoading, setIsLoading] = useState(true)
  const [runTutorial, setRunTutorial] = useState(false)
  const [currentSteps, setCurrentSteps] = useState<Step[]>([])
  const [tutorialStartTime, setTutorialStartTime] = useState<number>(0)
  const pathname = usePathname()
  const { toast } = useToast()
  const pb = getPocketBase()
  const analytics = useTutorialAnalytics()

  // Load tutorial settings from database
  const loadTutorialSettings = useCallback(async () => {
    try {
      const user = getUser()
      if (!user) return

      try {
        const data = await pb.collection('user_tutorial_settings').getFirstListItem(`user_id = "${user.id}"`)
        if (data) {
          setTutorialSettings({
            completed_tutorials: data.completed_tutorials || {},
            tutorial_preferences: data.tutorial_preferences || {
              auto_start: true,
              show_hints: true,
              skip_completed: true,
            },
          })
        }
      } catch (e: any) {
        if (e?.status !== 404) {
          console.error('Error loading tutorial settings:', e)
        }
      }
    } catch (error) {
      console.error('Error loading tutorial settings:', error)
    } finally {
      setIsLoading(false)
    }
  }, [pb])

  // Save tutorial settings to database
  const saveTutorialSettings = useCallback(async (settings: TutorialSettings) => {
    try {
      const user = getUser()
      if (!user) return

      try {
        const existing = await pb.collection('user_tutorial_settings').getFirstListItem(`user_id = "${user.id}"`)
        await pb.collection('user_tutorial_settings').update(existing.id, {
          completed_tutorials: settings.completed_tutorials,
          tutorial_preferences: settings.tutorial_preferences,
          updated_at: new Date().toISOString(),
        })
      } catch (e: any) {
        if (e?.status === 404) {
          await pb.collection('user_tutorial_settings').create({
            user_id: user.id,
            completed_tutorials: settings.completed_tutorials,
            tutorial_preferences: settings.tutorial_preferences,
            updated_at: new Date().toISOString(),
          })
        } else {
          console.error('Error saving tutorial settings:', e)
          toast({ title: "Error", description: "Failed to save tutorial settings", variant: "destructive" })
        }
      }
    } catch (error) {
      console.error('Error saving tutorial settings:', error)
    }
  }, [pb, toast])

  // Load settings on mount
  useEffect(() => {
    loadTutorialSettings()
  }, [loadTutorialSettings])

  // Auto-start tutorial for new routes
  useEffect(() => {
    if (isLoading) return

    const { auto_start, skip_completed } = tutorialSettings.tutorial_preferences
    const isCompleted = tutorialSettings.completed_tutorials[pathname]

    if (auto_start && !isCompleted && tutorialSteps[pathname] && !skip_completed) {
      // Small delay to ensure page is fully loaded
      const timer = setTimeout(() => {
        startTutorial(pathname)
      }, 1000)

      return () => clearTimeout(timer)
    }
  }, [pathname, tutorialSettings, isLoading])

  const startTutorial = useCallback((route?: string) => {
    const targetRoute = route || pathname
    const steps = tutorialSteps[targetRoute]

    if (!steps || steps.length === 0) {
      toast({
        title: "No Tutorial Available",
        description: "No tutorial is available for this page yet.",
        variant: "default",
      })
      return
    }

    setCurrentSteps(steps)
    setRunTutorial(true)
    setTutorialStartTime(Date.now())
    
    // Track tutorial start
    analytics.trackTutorialStarted(targetRoute, steps.length)
  }, [pathname, toast, analytics])

  const resetTutorial = useCallback(async (route: string) => {
    const newSettings = {
      ...tutorialSettings,
      completed_tutorials: {
        ...tutorialSettings.completed_tutorials,
        [route]: false,
      },
    }
    setTutorialSettings(newSettings)
    await saveTutorialSettings(newSettings)
    
    // Track tutorial reset
    analytics.trackTutorialReset(route)
    
    toast({
      title: "Tutorial Reset",
      description: `Tutorial for ${route} has been reset.`,
    })
  }, [tutorialSettings, saveTutorialSettings, toast, analytics])

  const resetAllTutorials = useCallback(async () => {
    const newSettings = {
      ...tutorialSettings,
      completed_tutorials: {},
    }
    setTutorialSettings(newSettings)
    await saveTutorialSettings(newSettings)
    
    toast({
      title: "All Tutorials Reset",
      description: "All tutorials have been reset and can be viewed again.",
    })
  }, [tutorialSettings, saveTutorialSettings, toast])

  const isTutorialCompleted = useCallback((route: string) => {
    return tutorialSettings.completed_tutorials[route] || false
  }, [tutorialSettings])

  const updateTutorialPreferences = useCallback(async (preferences: Partial<TutorialPreferences>) => {
    const newSettings = {
      ...tutorialSettings,
      tutorial_preferences: {
        ...tutorialSettings.tutorial_preferences,
        ...preferences,
      },
    }
    setTutorialSettings(newSettings)
    await saveTutorialSettings(newSettings)
    
    // Track settings change
    analytics.trackSettingsChanged(preferences)
  }, [tutorialSettings, saveTutorialSettings, analytics])

  const handleJoyrideCallback = useCallback(async (data: CallBackProps) => {
    const { status, type, index, action } = data

    // Track step views
    if (type === 'step:after' && currentSteps[index]) {
      analytics.trackTutorialStepViewed(pathname, index + 1, currentSteps[index].content)
    }

    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      setRunTutorial(false)
      
      const timeSpent = tutorialStartTime > 0 ? Date.now() - tutorialStartTime : 0
      
      if (status === STATUS.FINISHED) {
        // Track completion
        analytics.trackTutorialCompleted(pathname, currentSteps.length, timeSpent)
        
        // Mark tutorial as completed
        const newSettings = {
          ...tutorialSettings,
          completed_tutorials: {
            ...tutorialSettings.completed_tutorials,
            [pathname]: true,
          },
        }
        setTutorialSettings(newSettings)
        await saveTutorialSettings(newSettings)

        toast({
          title: "Tutorial Completed! 🎉",
          description: "You've completed the tutorial for this page.",
        })
      } else if (status === STATUS.SKIPPED) {
        // Track skip
        analytics.trackTutorialSkipped(pathname, index + 1, currentSteps.length)
        
        toast({
          title: "Tutorial Skipped",
          description: "You can restart the tutorial anytime from the help menu.",
        })
      }
    }
  }, [pathname, tutorialSettings, saveTutorialSettings, toast, analytics, currentSteps, tutorialStartTime])

  const contextValue: TutorialContextType = {
    startTutorial,
    resetTutorial,
    resetAllTutorials,
    isTutorialCompleted,
    tutorialPreferences: tutorialSettings.tutorial_preferences,
    updateTutorialPreferences,
    isLoading,
  }

  return (
    <TutorialContext.Provider value={contextValue}>
      {children}
      <Joyride
        steps={currentSteps}
        run={runTutorial}
        continuous
        showProgress
        showSkipButton
        callback={handleJoyrideCallback}
        styles={{
          options: {
            primaryColor: '#0a2642',
            textColor: '#333',
            backgroundColor: '#fff',
            overlayColor: 'rgba(0, 0, 0, 0.4)',
            arrowColor: '#fff',
            zIndex: 1000,
          },
          tooltip: {
            borderRadius: 8,
            fontSize: 14,
          },
          tooltipContainer: {
            textAlign: 'left',
          },
          buttonNext: {
            backgroundColor: '#0a2642',
            fontSize: 14,
            padding: '8px 16px',
          },
          buttonBack: {
            color: '#0a2642',
            fontSize: 14,
            padding: '8px 16px',
          },
          buttonSkip: {
            color: '#666',
            fontSize: 14,
          },
        }}
        locale={{
          back: 'Previous',
          close: 'Close',
          last: 'Finish',
          next: 'Next',
          skip: 'Skip Tutorial',
        }}
      />
    </TutorialContext.Provider>
  )
}

export function useTutorial() {
  const context = useContext(TutorialContext)
  if (context === undefined) {
    throw new Error('useTutorial must be used within a TutorialProvider')
  }
  return context
}