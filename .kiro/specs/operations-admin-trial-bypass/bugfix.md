# Bugfix Requirements Document

## Introduction

This document describes bugs affecting operations, support, and admin users who are incorrectly being shown the "14 days trial has ended" message when logging into the system, and operations users being redirected to the wrong dashboard after login. These staff users should never be subject to trial limitations, as they are system administrators, not regular customers. Additionally, the login system correctly routes operations managers to /operations, but something is intercepting this navigation and redirecting them to the regular user dashboard instead.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN an operations manager logs in with valid credentials THEN the system shows "Your 14-day free trial has ended" message

1.2 WHEN a support agent logs in with valid credentials THEN the system shows "Your 14-day free trial has ended" message

1.3 WHEN an admin user with an active admin_user_roles entry logs in THEN the system shows "Your 14-day free trial has ended" message

1.4 WHEN operations/support/admin users access the dashboard THEN the system redirects them to /trial-expired page

1.5 WHEN an operations manager logs in via /admin/login THEN the system redirects them to the regular user dashboard instead of /operations dashboard

### Expected Behavior (Correct)

2.1 WHEN an operations manager logs in with valid credentials THEN the system SHALL grant immediate access without any trial expiration messages

2.2 WHEN a support agent logs in with valid credentials THEN the system SHALL grant immediate access without any trial expiration messages

2.3 WHEN an admin user with an active admin_user_roles entry logs in THEN the system SHALL grant immediate access without any trial expiration messages

2.4 WHEN operations/support/admin users access the dashboard THEN the system SHALL NOT redirect them to /trial-expired page and SHALL allow full access to their respective portals

2.5 WHEN an operations manager logs in via /admin/login THEN the system SHALL redirect them directly to /operations dashboard without interference

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a regular user with an active trial (days remaining > 0) logs in THEN the system SHALL CONTINUE TO allow dashboard access without redirection

3.2 WHEN a regular user with an expired trial (created > 14 days ago and plan_type = 'trial') logs in THEN the system SHALL CONTINUE TO redirect to /trial-expired page

3.3 WHEN a regular user with a paid subscription (plan_type = 'paid') logs in THEN the system SHALL CONTINUE TO allow full dashboard access without trial checks

3.4 WHEN a regular user with 7 or fewer trial days remaining logs in THEN the system SHALL CONTINUE TO display the trial warning banner at the top of the dashboard

3.5 WHEN a support agent logs in via /admin/login THEN the system SHALL CONTINUE TO redirect them to /support dashboard

3.6 WHEN an admin user logs in via /admin/login THEN the system SHALL CONTINUE TO redirect them to /admin/dashboard
