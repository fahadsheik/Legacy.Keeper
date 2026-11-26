// Tutorial Analytics and Monitoring System

// Declare gtag for Google Analytics integration
declare function gtag(command: string, action: string, params?: Record<string, any>): void

export interface TutorialAnalyticsEvent {
  event: string
  route: string
  userId?: string
  timestamp: Date
  properties?: Record<string, any>
}

export interface TutorialMetrics {
  totalTutorials: number
  completedTutorials: number
  skippedTutorials: number
  averageCompletionTime: number
  mostPopularTutorials: string[]
  leastCompletedTutorials: string[]
  userEngagement: {
    newUsers: number
    returningUsers: number
    completionRate: number
  }
}

class TutorialAnalytics {
  private events: TutorialAnalyticsEvent[] = []
  private isEnabled: boolean = true

  constructor() {
    // Initialize analytics
    this.loadStoredEvents()
  }

  // Track tutorial events
  track(event: string, route: string, properties?: Record<string, any>) {
    if (!this.isEnabled) return

    const analyticsEvent: TutorialAnalyticsEvent = {
      event,
      route,
      timestamp: new Date(),
      properties: {
        userAgent: navigator.userAgent,
        screenResolution: `${screen.width}x${screen.height}`,
        ...properties,
      },
    }

    this.events.push(analyticsEvent)
    this.saveToStorage()
    
    // Send to analytics service (if configured)
    this.sendToAnalytics(analyticsEvent)
  }

  // Tutorial-specific tracking methods
  trackTutorialStarted(route: string, totalSteps: number) {
    this.track('tutorial_started', route, {
      total_steps: totalSteps,
      start_time: Date.now(),
    })
  }

  trackTutorialStepViewed(route: string, stepNumber: number, stepContent: string) {
    this.track('tutorial_step_viewed', route, {
      step_number: stepNumber,
      step_content: stepContent,
      view_time: Date.now(),
    })
  }

  trackTutorialCompleted(route: string, totalSteps: number, timeSpent: number) {
    this.track('tutorial_completed', route, {
      total_steps: totalSteps,
      time_spent: timeSpent,
      completion_rate: 100,
    })
  }

  trackTutorialSkipped(route: string, stepNumber: number, totalSteps: number) {
    this.track('tutorial_skipped', route, {
      step_number: stepNumber,
      total_steps: totalSteps,
      completion_rate: (stepNumber / totalSteps) * 100,
    })
  }

  trackTutorialReset(route: string) {
    this.track('tutorial_reset', route, {
      reset_time: Date.now(),
    })
  }

  trackSettingsChanged(preferences: Record<string, any>) {
    this.track('tutorial_settings_changed', window.location.pathname, {
      preferences,
      change_time: Date.now(),
    })
  }

  // Get analytics metrics
  getMetrics(): TutorialMetrics {
    const completedEvents = this.events.filter(e => e.event === 'tutorial_completed')
    const skippedEvents = this.events.filter(e => e.event === 'tutorial_skipped')
    const startedEvents = this.events.filter(e => e.event === 'tutorial_started')

    const routeCompletions = completedEvents.reduce((acc, event) => {
      acc[event.route] = (acc[event.route] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const mostPopular = Object.entries(routeCompletions)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([route]) => route)

    const leastCompleted = Object.entries(routeCompletions)
      .sort(([,a], [,b]) => a - b)
      .slice(0, 5)
      .map(([route]) => route)

    const totalTime = completedEvents.reduce((sum, event) => {
      return sum + (event.properties?.time_spent || 0)
    }, 0)

    return {
      totalTutorials: startedEvents.length,
      completedTutorials: completedEvents.length,
      skippedTutorials: skippedEvents.length,
      averageCompletionTime: completedEvents.length > 0 ? totalTime / completedEvents.length : 0,
      mostPopularTutorials: mostPopular,
      leastCompletedTutorials: leastCompleted,
      userEngagement: {
        newUsers: this.getUniqueUsers().length,
        returningUsers: this.getReturningUsers().length,
        completionRate: startedEvents.length > 0 ? (completedEvents.length / startedEvents.length) * 100 : 0,
      },
    }
  }

  // Get tutorial completion rates by route
  getCompletionRates(): Record<string, number> {
    const startedByRoute = this.events
      .filter(e => e.event === 'tutorial_started')
      .reduce((acc, event) => {
        acc[event.route] = (acc[event.route] || 0) + 1
        return acc
      }, {} as Record<string, number>)

    const completedByRoute = this.events
      .filter(e => e.event === 'tutorial_completed')
      .reduce((acc, event) => {
        acc[event.route] = (acc[event.route] || 0) + 1
        return acc
      }, {} as Record<string, number>)

    const completionRates: Record<string, number> = {}
    Object.keys(startedByRoute).forEach(route => {
      const started = startedByRoute[route] || 0
      const completed = completedByRoute[route] || 0
      completionRates[route] = started > 0 ? (completed / started) * 100 : 0
    })

    return completionRates
  }

  // Export analytics data
  exportData(): string {
    const metrics = this.getMetrics()
    const completionRates = this.getCompletionRates()
    
    const report = {
      generatedAt: new Date().toISOString(),
      summary: metrics,
      completionRates,
      events: this.events,
    }

    return JSON.stringify(report, null, 2)
  }

  // Clear analytics data
  clearData() {
    this.events = []
    localStorage.removeItem('tutorial_analytics')
  }

  // Private methods
  private loadStoredEvents() {
    try {
      const stored = localStorage.getItem('tutorial_analytics')
      if (stored) {
        this.events = JSON.parse(stored).map((event: any) => ({
          ...event,
          timestamp: new Date(event.timestamp),
        }))
      }
    } catch (error) {
      console.warn('Failed to load tutorial analytics:', error)
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('tutorial_analytics', JSON.stringify(this.events))
    } catch (error) {
      console.warn('Failed to save tutorial analytics:', error)
    }
  }

  private sendToAnalytics(event: TutorialAnalyticsEvent) {
    // Integration point for external analytics services
    // Example: Google Analytics, Mixpanel, etc.
    
    // Google Analytics 4 example:
    if (typeof gtag !== 'undefined') {
      gtag('event', event.event, {
        custom_parameter_route: event.route,
        custom_parameter_timestamp: event.timestamp.toISOString(),
        ...event.properties,
      })
    }

    // Console logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 Tutorial Analytics:', event)
    }
  }

  private getUniqueUsers(): string[] {
    const users = new Set<string>()
    this.events.forEach(event => {
      if (event.userId) {
        users.add(event.userId)
      }
    })
    return Array.from(users)
  }

  private getReturningUsers(): string[] {
    const userSessions = new Map<string, Date[]>()
    
    this.events.forEach(event => {
      if (event.userId) {
        if (!userSessions.has(event.userId)) {
          userSessions.set(event.userId, [])
        }
        userSessions.get(event.userId)!.push(event.timestamp)
      }
    })

    const returningUsers: string[] = []
    userSessions.forEach((sessions, userId) => {
      if (sessions.length > 1) {
        returningUsers.push(userId)
      }
    })

    return returningUsers
  }
}

// Singleton instance
export const tutorialAnalytics = new TutorialAnalytics()

// React hook for tutorial analytics
export function useTutorialAnalytics() {
  return {
    track: tutorialAnalytics.track.bind(tutorialAnalytics),
    trackTutorialStarted: tutorialAnalytics.trackTutorialStarted.bind(tutorialAnalytics),
    trackTutorialStepViewed: tutorialAnalytics.trackTutorialStepViewed.bind(tutorialAnalytics),
    trackTutorialCompleted: tutorialAnalytics.trackTutorialCompleted.bind(tutorialAnalytics),
    trackTutorialSkipped: tutorialAnalytics.trackTutorialSkipped.bind(tutorialAnalytics),
    trackTutorialReset: tutorialAnalytics.trackTutorialReset.bind(tutorialAnalytics),
    trackSettingsChanged: tutorialAnalytics.trackSettingsChanged.bind(tutorialAnalytics),
    getMetrics: tutorialAnalytics.getMetrics.bind(tutorialAnalytics),
    getCompletionRates: tutorialAnalytics.getCompletionRates.bind(tutorialAnalytics),
    exportData: tutorialAnalytics.exportData.bind(tutorialAnalytics),
    clearData: tutorialAnalytics.clearData.bind(tutorialAnalytics),
  }
}