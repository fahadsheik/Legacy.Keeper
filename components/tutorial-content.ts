// Enhanced Tutorial Content Configuration
// This file contains improved tutorial steps with better UX and content

export interface TutorialStep {
  target: string
  content: string
  placement: 'top' | 'bottom' | 'left' | 'right'
  title?: string
  showProgress?: boolean
  showSkipButton?: boolean
}

export const enhancedTutorialSteps: Record<string, TutorialStep[]> = {
  '/dashboard': [
    {
      target: '.stats-overview',
      title: 'Welcome to Legacy Keeper! 👋',
      content: 'This dashboard gives you a quick overview of your financial data, pending requests, and account activity. These cards show your most important metrics at a glance.',
      placement: 'bottom',
      showProgress: true,
    },
    {
      target: '.quick-actions',
      title: 'Quick Actions ⚡',
      content: 'Save time with these quick action buttons! Add transactions, create requests, or access frequently used features without navigating through menus.',
      placement: 'bottom',
    },
    {
      target: '.recent-transactions',
      title: 'Recent Activity 📊',
      content: 'Stay up-to-date with your latest transactions and reminders. Click on any item to view detailed information or make changes.',
      placement: 'top',
    },
    {
      target: '.sidebar',
      title: 'Navigation Menu 🧭',
      content: 'Use this sidebar to navigate between different sections of your account. Everything is organized by category for easy access.',
      placement: 'right',
    },
  ],
  
  '/dashboard/transactions': [
    {
      target: '.page-header',
      title: 'Transaction Management 💰',
      content: 'This is your financial command center! Here you can view, add, edit, and manage all your income and expense transactions.',
      placement: 'bottom',
    },
    {
      target: '.add-transaction-btn',
      title: 'Add New Transaction ➕',
      content: 'Click here to record a new transaction. You can add both money you\'ve paid out and money you\'ve received, with full details and attachments.',
      placement: 'bottom',
    },
    {
      target: '.transactions-table',
      title: 'Your Transaction History 📋',
      content: 'All your transactions are listed here with powerful search and filtering options. You can sort by date, amount, type, or payment method to find exactly what you need.',
      placement: 'top',
    },
    {
      target: '.export-btn',
      title: 'Export Your Data 📤',
      content: 'Need your transaction data for taxes or record-keeping? Export everything to CSV or PDF format with just one click.',
      placement: 'left',
    },
  ],

  '/dashboard/settings': [
    {
      target: '.settings-tabs',
      title: 'Account Settings ⚙️',
      content: 'Welcome to your account settings! Use these tabs to customize your profile, notifications, security, and privacy preferences.',
      placement: 'bottom',
    },
    {
      target: '.profile-section',
      title: 'Profile Information 👤',
      content: 'Keep your personal information up-to-date here. This includes your name, contact details, and profile photo.',
      placement: 'right',
    },
    {
      target: '.notification-preferences',
      title: 'Notification Settings 🔔',
      content: 'Control how and when you receive notifications. You can customize alerts for different types of activities and choose your preferred delivery method.',
      placement: 'right',
    },
    {
      target: '.security-settings',
      title: 'Security & Privacy 🔒',
      content: 'Protect your account with strong security settings. Manage your password, enable two-factor authentication, and review login activity.',
      placement: 'right',
    },
  ],

  '/dashboard/nominees': [
    {
      target: '.page-header',
      title: 'Nominee Management 👥',
      content: 'Nominees are trusted individuals who can access specific parts of your account when needed. This is an important part of your digital legacy planning.',
      placement: 'bottom',
    },
    {
      target: '.add-nominee-btn',
      title: 'Add a Nominee ➕',
      content: 'Add trusted family members or friends as nominees. You can control exactly which sections of your account they can access.',
      placement: 'bottom',
    },
    {
      target: '.access-categories',
      title: 'Access Control 🎛️',
      content: 'Fine-tune what each nominee can see and do. You can grant access to specific categories like Finance, Family records, or Business information.',
      placement: 'left',
    },
  ],

  '/dashboard/trustees': [
    {
      target: '.page-header',
      title: 'Trustee Management 🛡️',
      content: 'Trustees can approve important actions and oversee account activities. They provide an extra layer of security and oversight for your digital assets.',
      placement: 'bottom',
    },
    {
      target: '.add-trustee-btn',
      title: 'Add a Trustee ➕',
      content: 'Select trusted individuals to serve as trustees. They can approve transactions, verify important changes, and help protect your account.',
      placement: 'bottom',
    },
    {
      target: '.approval-settings',
      title: 'Approval Configuration ✅',
      content: 'Configure which actions require trustee approval and how many trustees need to approve each type of action.',
      placement: 'left',
    },
  ],

  '/help': [
    {
      target: '.help-header',
      title: 'Help & Support Center 🆘',
      content: 'Welcome to our comprehensive help center! Find answers to common questions, browse guides, and get the support you need.',
      placement: 'bottom',
    },
    {
      target: '.faq-search',
      title: 'Smart Search 🔍',
      content: 'Use our intelligent search to find answers quickly. Just type your question or keywords, and we\'ll show you the most relevant help articles.',
      placement: 'bottom',
    },
    {
      target: '.faq-categories',
      title: 'Browse by Category 📚',
      content: 'Explore help topics organized by category. Whether you need help with finances, family features, or account settings, we\'ve got you covered.',
      placement: 'top',
    },
    {
      target: '.contact-support',
      title: 'Direct Support 💬',
      content: 'Can\'t find what you\'re looking for? Our support team is here to help! Send us a message and we\'ll get back to you quickly.',
      placement: 'left',
    },
  ],

  '/dashboard/admin/affiliates': [
    {
      target: '.admin-header',
      title: 'Affiliate Program Management 🤝',
      content: 'Welcome to the affiliate management dashboard! Here you can oversee your affiliate program, track performance, and manage payouts.',
      placement: 'bottom',
    },
    {
      target: '.affiliate-stats',
      title: 'Program Metrics 📈',
      content: 'Monitor key performance indicators for your affiliate program including total affiliates, commission earnings, and conversion rates.',
      placement: 'bottom',
    },
    {
      target: '.payout-actions',
      title: 'Commission Payouts 💸',
      content: 'Review and approve commission payouts for your affiliates. Track payment history and manage payout schedules.',
      placement: 'left',
    },
  ],

  '/dashboard/admin/operations': [
    {
      target: '.admin-header',
      title: 'Operations Management 🏢',
      content: 'Manage your operations team, assign tasks, and oversee administrative functions from this centralized dashboard.',
      placement: 'bottom',
    },
    {
      target: '.task-management',
      title: 'Task Assignment 📋',
      content: 'Create, assign, and track operational tasks. Monitor progress and ensure your team stays productive and organized.',
      placement: 'top',
    },
    {
      target: '.role-assignment',
      title: 'Team Permissions 👥',
      content: 'Assign roles and permissions to team members. Control who can access what features and maintain proper security protocols.',
      placement: 'left',
    },
  ],
}

// Tutorial content customization options
export const tutorialCustomization = {
  // Tone and style guidelines
  tone: {
    friendly: true,
    professional: true,
    encouraging: true,
    concise: true,
  },
  
  // Content principles
  principles: [
    'Use clear, simple language',
    'Include relevant emojis for visual appeal',
    'Focus on benefits and value',
    'Provide actionable guidance',
    'Keep steps concise but informative',
    'Use encouraging and positive language',
    'Include context about why features matter',
  ],
  
  // Accessibility considerations
  accessibility: [
    'Provide descriptive titles for each step',
    'Use high contrast colors',
    'Ensure keyboard navigation works',
    'Include alternative text concepts',
    'Support screen readers',
  ],
  
  // Localization ready
  localization: {
    defaultLanguage: 'en',
    supportedLanguages: ['en'],
    contentKeys: 'tutorial.steps',
  },
}

// Tutorial analytics events
export const tutorialAnalytics = {
  events: [
    'tutorial_started',
    'tutorial_step_viewed',
    'tutorial_completed',
    'tutorial_skipped',
    'tutorial_reset',
    'settings_changed',
  ],
  
  properties: [
    'route',
    'step_number',
    'total_steps',
    'completion_rate',
    'time_spent',
    'user_preferences',
  ],
}