# Implementation Plan: Internal Nominee Notification Optimization

## Overview

This implementation modifies the `notifyNomineesAboutFinanceUpdate` function in `app/actions/nominee-notifications.ts` to detect whether nominees are internal users (registered in the system) or external users, and route notifications accordingly. Internal nominees receive in-app notifications while external nominees continue receiving emails. The implementation uses existing helpers (`getUserByEmail` and `createInternalNotification`) and maintains all existing access control rules.

## Tasks

- [ ] 1. Modify notifyNomineesAboutFinanceUpdate to detect internal vs external nominees
  - [x] 1.1 Import getUserByEmail and createInternalNotification helpers
    - Add imports from `app/actions/internal-notifications.ts`
    - _Requirements: 1.1, 1.2_
  
  - [x] 1.2 Implement internal nominee detection logic
    - After filtering eligible nominees, iterate through each nominee
    - Call `getUserByEmail(nominee.email)` for each nominee
    - Store the result to determine routing (internal vs external)
    - Log classification decision for each nominee
    - _Requirements: 1.1, 1.2, 1.3, 6.1, 6.2_
  
  - [ ]* 1.3 Write property test for internal nominee detection
    - **Property 1: Internal Nominee Detection and Routing**
    - **Validates: Requirements 1.1, 1.2, 1.3, 2.1, 2.4**
    - Generate random nominee lists with mixed internal/external emails
    - Verify internal nominees receive in-app notifications only
    - Verify external nominees receive email notifications only

- [ ] 2. Implement in-app notification creation for internal nominees
  - [x] 2.1 Create in-app notifications for internal nominees
    - When nominee is internal (exists = true), extract userId from getUserByEmail result
    - Call `createInternalNotification` with appropriate parameters:
      - userId: from getUserByEmail result
      - title: e.g., "New Debt/Loan Added" or "Insurance Updated"
      - message: e.g., "{userName} has {action} a {itemType} titled '{itemTitle}'"
      - type: "access_granted"
      - data: include itemType, itemTitle, action, category, viewUrl (dashboardPath), ownerName
    - Log success or failure of notification creation
    - Skip email sending for internal nominees
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 6.2_
  
  - [ ]* 2.2 Write property test for in-app notification structure
    - **Property 3: In-App Notification Structure**
    - **Validates: Requirements 2.2, 2.3**
    - Generate random notification configs
    - Verify all in-app notifications contain required fields
    - Verify type is "access_granted"
  
  - [ ]* 2.3 Write unit tests for in-app notification creation
    - Test internal nominee receives in-app notification with correct structure
    - Test notification includes all required data fields
    - Test notification is created with correct user_id
    - _Requirements: 2.1, 2.2, 2.3_

- [ ] 3. Maintain email notifications for external nominees
  - [x] 3.1 Preserve email sending logic for external nominees
    - When nominee is external (exists = false), use existing sendMail logic
    - Ensure email content remains unchanged
    - Log email sending success or failure
    - _Requirements: 3.1, 3.2, 3.3, 6.2_
  
  - [ ]* 3.2 Write property test for external nominee routing
    - **Property 2: External Nominee Routing**
    - **Validates: Requirements 3.1, 3.3**
    - Generate random nominee lists with external emails
    - Verify external nominees receive email notifications only
    - Verify no in-app notifications are created for external nominees
  
  - [ ]* 3.3 Write property test for email notification structure
    - **Property 4: Email Notification Structure**
    - **Validates: Requirements 3.2**
    - Generate random notification configs
    - Verify all emails contain item type, title, action, and view link
    - Verify subject and body format

- [x] 4. Checkpoint - Ensure core routing logic works
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement error handling and resilience
  - [x] 5.1 Add error handling for getUserByEmail failures
    - Wrap getUserByEmail call in try-catch
    - On error, log the error and treat nominee as external (fallback to email)
    - Continue processing other nominees
    - _Requirements: 5.1, 5.2, 5.3, 6.3_
  
  - [x] 5.2 Add error handling for createInternalNotification failures
    - Wrap createInternalNotification call in try-catch
    - On error, log the error with user ID and details
    - Do NOT send fallback email (avoid duplicate notifications)
    - Continue processing other nominees
    - _Requirements: 5.2, 5.3, 6.3_
  
  - [x] 5.3 Ensure email sending errors don't stop processing
    - Verify existing email error handling continues processing other nominees
    - Ensure errors are logged but not thrown
    - _Requirements: 5.1, 5.3, 6.3_
  
  - [ ]* 5.4 Write property test for email failure resilience
    - **Property 7: Email Failure Resilience**
    - **Validates: Requirements 5.1**
    - Generate random nominee lists
    - Simulate email failure for one nominee
    - Verify other nominees still receive notifications
  
  - [ ]* 5.5 Write property test for in-app notification failure resilience
    - **Property 8: In-App Notification Failure Resilience**
    - **Validates: Requirements 5.2**
    - Generate random nominee lists
    - Simulate in-app notification failure for one nominee
    - Verify other nominees still receive notifications
  
  - [ ]* 5.6 Write property test for non-interference with main workflow
    - **Property 9: Non-Interference with Main Workflow**
    - **Validates: Requirements 5.3**
    - Generate random error scenarios
    - Verify notification system never throws exceptions
    - Verify calling function can complete successfully

- [ ] 6. Verify access control rules are maintained
  - [x] 6.1 Verify immediate access filtering works for both notification types
    - Test that nominees without immediate access receive no notifications
    - Test applies to both internal and external nominees
    - _Requirements: 4.1_
  
  - [x] 6.2 Verify category access filtering works for both notification types
    - Test that nominees without category access receive no notifications
    - Test applies to both internal and external nominees
    - _Requirements: 4.2, 4.3_
  
  - [ ]* 6.3 Write property test for access level filtering
    - **Property 5: Access Level Filtering**
    - **Validates: Requirements 4.1**
    - Generate random nominee lists with mixed access levels
    - Verify only immediate access nominees receive notifications
  
  - [ ]* 6.4 Write property test for category access filtering
    - **Property 6: Category Access Filtering**
    - **Validates: Requirements 4.2, 4.3**
    - Generate random nominee lists with mixed access categories
    - Verify only nominees with matching category access receive notifications

- [x] 7. Enhance logging for debugging and monitoring
  - [x] 7.1 Add comprehensive logging for routing decisions
    - Log internal vs external classification for each nominee
    - Log which notification method is used (email or in-app)
    - Log success/failure of each notification attempt
    - Log total counts of notifications sent via each method
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [ ]* 7.2 Write unit tests for logging output
    - Test that classification decisions are logged
    - Test that notification method is logged
    - Test that success/failure is logged
    - _Requirements: 6.1, 6.2, 6.3_

- [ ] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties (9 properties total)
- Unit tests validate specific examples and edge cases
- The implementation uses existing helpers and maintains backward compatibility
- All errors are caught and logged to ensure non-interference with main workflow
