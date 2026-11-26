# Bugfix Requirements Document

## Introduction

New users are immediately seeing the "your 14 day trial has ended" message upon account creation instead of receiving a proper 14-day trial period starting from their registration date. This prevents new users from accessing the platform and experiencing the product during their intended trial period.

The bug affects the user registration flow where the trial period initialization is not working correctly, causing the trial status check to incorrectly determine that the trial has already expired for brand new accounts.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a new user completes registration THEN the system immediately redirects them to the trial expired page showing "your 14 day trial has ended"

1.2 WHEN a new user's trial status is checked via `/api/auth/trial-status` THEN the system incorrectly calculates the trial as expired despite the account being newly created

1.3 WHEN the user record is created in the database THEN the system does not set the `trial_expiry` field, relying on fallback logic that may be failing

### Expected Behavior (Correct)

2.1 WHEN a new user completes registration THEN the system SHALL grant them a full 14-day trial period starting from their registration timestamp

2.2 WHEN a new user's trial status is checked via `/api/auth/trial-status` THEN the system SHALL correctly calculate that they have 14 days remaining in their trial

2.3 WHEN the user record is created in the database THEN the system SHALL either set the `trial_expiry` field to `created + 14 days` OR ensure the `created` timestamp is properly set for fallback calculation

2.4 WHEN a new user logs in for the first time THEN the system SHALL allow them to access the dashboard without showing the trial expired message

### Unchanged Behavior (Regression Prevention)

3.1 WHEN an existing user with an active trial (not expired) accesses the platform THEN the system SHALL CONTINUE TO allow dashboard access and show correct days remaining

3.2 WHEN an existing user's trial has genuinely expired (14+ days after creation) THEN the system SHALL CONTINUE TO redirect them to the trial expired page

3.3 WHEN a paid user accesses the platform THEN the system SHALL CONTINUE TO bypass trial checks and grant full access

3.4 WHEN admin users (super_admin, admin, operations, support) access the platform THEN the system SHALL CONTINUE TO bypass trial checks and grant full access

3.5 WHEN the trial status API calculates days remaining for users with active trials THEN the system SHALL CONTINUE TO return accurate day counts for the trial banner display
