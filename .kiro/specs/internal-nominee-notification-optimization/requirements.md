# Requirements Document

## Introduction

This feature optimizes the notification system for internal nominees who are registered users in the Legacy Keeper system. Currently, all nominees receive email notifications when finance or financial planning data is added or updated. For internal nominees who can log in and view updates through their dashboard, these email notifications are redundant. This feature will skip email notifications for internal nominees and instead create in-app notifications, reducing email noise while maintaining visibility.

## Glossary

- **Internal_Nominee**: A nominee whose email address exists in the users table, indicating they are a registered user of the system
- **External_Nominee**: A nominee whose email address does not exist in the users table
- **Notification_System**: The system component responsible for sending notifications to nominees
- **Finance_Update**: Any addition or modification to finance-related data (debts/loans, deposits/investments, insurance)
- **Financial_Planning_Update**: Any addition or modification to financial planning data (business plans, wills)
- **In_App_Notification**: A notification stored in the internal_notifications collection that appears in the user's dashboard
- **Email_Notification**: A notification sent via email using the sendMail function
- **Immediate_Access**: An access level that allows nominees to view data immediately without waiting for legacy protocol activation

## Requirements

### Requirement 1: Detect Internal Nominees

**User Story:** As the system, I want to identify which nominees are internal users, so that I can route notifications appropriately.

#### Acceptance Criteria

1. WHEN a finance or financial planning update notification is triggered, THE Notification_System SHALL check if each nominee's email exists in the users table
2. THE Notification_System SHALL classify nominees as Internal_Nominee or External_Nominee based on the email lookup result
3. THE Notification_System SHALL retrieve the user_id for each Internal_Nominee for in-app notification creation

### Requirement 2: Send In-App Notifications to Internal Nominees

**User Story:** As an internal nominee, I want to receive in-app notifications instead of emails, so that I can view updates when I log in without email clutter.

#### Acceptance Criteria

1. WHEN a Finance_Update or Financial_Planning_Update occurs, THE Notification_System SHALL create an in-app notification for each Internal_Nominee with appropriate access
2. THE In_App_Notification SHALL include the item type, item title, action performed, and a link to view the item
3. THE In_App_Notification SHALL be stored in the internal_notifications collection with type "finance_update" or "financial_planning_update"
4. THE Notification_System SHALL NOT send an Email_Notification to Internal_Nominees for finance or financial planning updates

### Requirement 3: Continue Email Notifications for External Nominees

**User Story:** As an external nominee, I want to continue receiving email notifications, so that I am informed of updates even though I don't have a system account.

#### Acceptance Criteria

1. WHEN a Finance_Update or Financial_Planning_Update occurs, THE Notification_System SHALL send an Email_Notification to each External_Nominee with appropriate access
2. THE Email_Notification SHALL include the same content as before (item type, title, action, view link)
3. THE Notification_System SHALL NOT create in-app notifications for External_Nominees

### Requirement 4: Maintain Access Control Rules

**User Story:** As the system, I want to respect existing access control rules, so that nominees only receive notifications for categories they have access to.

#### Acceptance Criteria

1. THE Notification_System SHALL only notify nominees who have Immediate_Access level
2. THE Notification_System SHALL only notify nominees whose access_categories include the relevant category (Finance, Financial Planning, or Family)
3. WHEN a nominee does not have access to a category, THE Notification_System SHALL NOT send any notification (email or in-app) for that category

### Requirement 5: Handle Notification Failures Gracefully

**User Story:** As the system, I want to handle notification failures without breaking the main workflow, so that data updates succeed even if notifications fail.

#### Acceptance Criteria

1. WHEN an Email_Notification fails to send, THE Notification_System SHALL log the error and continue processing other nominees
2. WHEN an In_App_Notification fails to create, THE Notification_System SHALL log the error and continue processing other nominees
3. THE Notification_System SHALL NOT throw exceptions that would prevent the Finance_Update or Financial_Planning_Update from completing

### Requirement 6: Log Notification Routing Decisions

**User Story:** As a developer, I want detailed logs of notification routing decisions, so that I can debug issues and verify correct behavior.

#### Acceptance Criteria

1. THE Notification_System SHALL log whether each nominee is classified as Internal_Nominee or External_Nominee
2. THE Notification_System SHALL log which notification method (email or in-app) is used for each nominee
3. THE Notification_System SHALL log the success or failure of each notification attempt
4. THE Notification_System SHALL log the total count of notifications sent via each method
