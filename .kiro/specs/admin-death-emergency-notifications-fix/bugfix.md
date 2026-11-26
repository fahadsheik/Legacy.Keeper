# Bugfix Requirements Document

## Introduction

Admin notifications are not working properly for death and emergency events. The system has two separate notification systems:
- **PocketBase notifications collection**: Used by the main application for user notifications
- **Supabase internal_notifications table**: Used only by the emergency request submission endpoint

When death incidents are reported through the Legacy Protocol (via `reportIncident` and `uploadCertificate` functions in `app/actions/legacy-protocol.ts`), admin notifications are created in the PocketBase `notifications` collection. However, when emergency access requests are submitted (via `app/api/emergency/submit/route.ts`), the system attempts to create notifications in a Supabase `internal_notifications` table that doesn't exist or isn't being read by the admin dashboard.

This architectural inconsistency causes admin notifications to fail for emergency requests while death notifications work correctly through the PocketBase system.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN an emergency access request is submitted via `/api/emergency/submit` THEN the system attempts to insert notifications into Supabase's `internal_notifications` table which fails silently

1.2 WHEN the emergency notification insertion fails THEN admins do not receive any in-app notifications about the emergency request

1.3 WHEN admins check their notification panel THEN emergency access requests are not visible even though they were successfully created in the `emergency_requests` table

1.4 WHEN a death incident is reported via Legacy Protocol THEN notifications are correctly created in PocketBase's `notifications` collection and admins can see them

### Expected Behavior (Correct)

2.1 WHEN an emergency access request is submitted via `/api/emergency/submit` THEN the system SHALL create admin notifications in PocketBase's `notifications` collection (consistent with death incident notifications)

2.2 WHEN emergency notifications are created THEN admins with emergency permissions SHALL receive in-app notifications visible in their notification panel

2.3 WHEN admins check their notification panel THEN both emergency access requests and death incident reports SHALL be visible

2.4 WHEN notification creation fails THEN the system SHALL log the error but SHALL NOT fail the emergency request submission

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a death incident is reported via Legacy Protocol THEN the system SHALL CONTINUE TO create notifications in PocketBase's `notifications` collection

3.2 WHEN emergency request emails are sent to the operations team THEN the system SHALL CONTINUE TO send those emails successfully

3.3 WHEN emergency requests are created THEN they SHALL CONTINUE TO be stored in the `emergency_requests` table

3.4 WHEN admins query emergency requests via `/api/admin/emergency/requests` THEN they SHALL CONTINUE TO receive the list of requests

3.5 WHEN the notification system is unavailable THEN emergency request submission SHALL CONTINUE TO succeed (fire-and-forget pattern)
