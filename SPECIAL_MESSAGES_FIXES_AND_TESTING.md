# Special Messages - Fixes and Testing Guide ✅

## Issues Fixed

### 1. Form Hanging on Save with External Emails

**Problem**: When adding external emails and clicking save, the form would hang indefinitely without response.

**Root Cause**: The `deliverSpecialMessageNow()` function was being awaited in the `createSpecialMessage()` action, causing the request to hang while trying to:
- Check if recipients are internal users
- Send emails to all recipients
- Create internal notifications

**Solution**:
1. Made immediate delivery non-blocking by removing `await`
2. Added `.catch()` to handle errors without blocking
3. Wrapped `deliverSpecialMessageNow()` in try-catch for better error handling
4. Added null check for `userId` before creating internal notifications

**Code Changes**:
```typescript
// Before (blocking):
if (deliveryTrigger === "immediate") {
  await deliverSpecialMessageNow(record.id, user.id, userName)
}

// After (non-blocking):
if (deliveryTrigger === "immediate") {
  deliverSpecialMessageNow(record.id, user.id, userName).catch((e) => {
    console.error("Error delivering immediate message:", e)
  })
}
```

### 2. Document Viewer Integration

**Problem**: Need to verify that document viewing works correctly with the glazed modal.

**Solution**: Integrated `FileViewerModal` component across all special message views.

## Testing Checklist

### A. Form Submission Tests

#### Test 1: Save with External Emails Only
- [ ] Open special messages page
- [ ] Click "Create Message"
- [ ] Select "Send to external email addresses only"
- [ ] Add 2-3 external emails
- [ ] Write a message
- [ ] Click "Create Message"
- [ ] **Expected**: Form saves immediately, success toast appears
- [ ] **Expected**: Message appears in list with external email recipients

#### Test 2: Save with Nominees + External Emails
- [ ] Click "Create Message"
- [ ] Select "Send to my nominees (+ optional external emails)"
- [ ] Select 1-2 nominees
- [ ] Add 1-2 external emails
- [ ] Write a message
- [ ] Click "Create Message"
- [ ] **Expected**: Form saves immediately
- [ ] **Expected**: Message shows both nominees and external emails

#### Test 3: Immediate Delivery
- [ ] Click "Create Message"
- [ ] Select "Send immediately" timing
- [ ] Add recipients (nominees or external)
- [ ] Write message
- [ ] Click "Create Message"
- [ ] **Expected**: Form saves immediately (doesn't wait for emails)
- [ ] **Expected**: Success message appears
- [ ] **Expected**: Message marked as "Delivered"
- [ ] **Check email**: Recipients should receive emails (may take a few seconds)

#### Test 4: Scheduled Delivery
- [ ] Click "Create Message"
- [ ] Select "Schedule for a specific date"
- [ ] Pick a future date/time
- [ ] Add recipients
- [ ] Write message
- [ ] Click "Create Message"
- [ ] **Expected**: Form saves immediately
- [ ] **Expected**: Message shows as "Pending" with scheduled date

#### Test 5: After Death Delivery
- [ ] Click "Create Message"
- [ ] Select "Send after my death"
- [ ] Add recipients
- [ ] Write message
- [ ] Click "Create Message"
- [ ] **Expected**: Form saves immediately
- [ ] **Expected**: Message shows as "Pending"

### B. Document Viewer Tests

#### Test 6: View PDF Attachment from Card
- [ ] Create message with PDF attachment
- [ ] Save message
- [ ] In message list, click "View" on attachment badge
- [ ] **Expected**: Glazed modal opens with blurred background
- [ ] **Expected**: PDF displays in iframe
- [ ] **Expected**: Download button works
- [ ] **Expected**: Click outside closes modal
- [ ] **Expected**: ESC key closes modal
- [ ] **Expected**: X button closes modal

#### Test 7: View Image Attachment from Card
- [ ] Create message with image (JPG/PNG)
- [ ] Save message
- [ ] Click "View" on attachment badge
- [ ] **Expected**: Glazed modal opens
- [ ] **Expected**: Image displays full-size
- [ ] **Expected**: All close methods work

#### Test 8: View Attachment from Detail Modal
- [ ] Click "View" (eye icon) on a message card
- [ ] Detail modal opens
- [ ] Click "View" button in attachment section
- [ ] **Expected**: Glazed viewer opens on top of detail modal
- [ ] **Expected**: Document displays correctly
- [ ] Close viewer
- [ ] **Expected**: Returns to detail modal (still open)
- [ ] Click "Download" button
- [ ] **Expected**: File downloads/opens in new tab

#### Test 9: View Attachment from Viewer Page (Internal Users)
- [ ] As internal user, receive immediate message
- [ ] Click notification or email link
- [ ] Opens viewer page
- [ ] Click "View" button in attachment section
- [ ] **Expected**: Glazed modal opens
- [ ] **Expected**: Document displays
- [ ] Close and click "Download"
- [ ] **Expected**: File downloads

### C. Voice Note Tests

#### Test 10: Record and Play Voice Note
- [ ] Create message
- [ ] Click microphone button
- [ ] **Expected**: Recording starts with timer
- [ ] Record for 5-10 seconds
- [ ] Click stop
- [ ] **Expected**: Playback controls appear
- [ ] Click play
- [ ] **Expected**: Voice note plays
- [ ] Save message
- [ ] **Expected**: Voice note saves with message

#### Test 11: Voice Note in Viewer
- [ ] Open message with voice note
- [ ] **Expected**: Voice note player displays
- [ ] Click play
- [ ] **Expected**: Audio plays correctly
- [ ] **Expected**: Progress bar works
- [ ] **Expected**: Pause/play toggle works

### D. Recipient Tests

#### Test 12: External Email Validation
- [ ] Try adding invalid email (no @)
- [ ] **Expected**: Error toast appears
- [ ] Try adding duplicate email
- [ ] **Expected**: Error toast appears
- [ ] Add valid email
- [ ] **Expected**: Email added to list
- [ ] Remove email
- [ ] **Expected**: Email removed from list

#### Test 13: Mixed Recipients Display
- [ ] Create message with 2 nominees + 2 external emails
- [ ] Save message
- [ ] View message card
- [ ] **Expected**: Shows all 4 recipients as badges
- [ ] **Expected**: Nominees show name + email
- [ ] **Expected**: External emails show email only

### E. Delivery Tests

#### Test 14: Immediate Delivery to External User
- [ ] Create message with immediate delivery
- [ ] Add external email (your test email)
- [ ] Include message text, voice note, and attachment
- [ ] Save
- [ ] **Check email inbox**:
  - [ ] Email received within 1-2 minutes
  - [ ] Subject: "Special Message from [Your Name]"
  - [ ] Message text displays correctly
  - [ ] Voice note button present and works
  - [ ] Attachment button present and works

#### Test 15: Immediate Delivery to Internal User
- [ ] Create message with immediate delivery
- [ ] Add nominee who is also a user
- [ ] Save
- [ ] **Check recipient's account**:
  - [ ] Internal notification appears
  - [ ] Email received with "View Message" button
  - [ ] Click button → opens viewer page
  - [ ] Message displays correctly

### F. Error Handling Tests

#### Test 16: Save Without Recipients
- [ ] Create message
- [ ] Don't select any nominees or add emails
- [ ] Click save
- [ ] **Expected**: Error toast "Please select at least one nominee or add an external email"

#### Test 17: Save Without Message
- [ ] Create message
- [ ] Add recipients but leave message empty
- [ ] Click save
- [ ] **Expected**: Error toast "Please enter a message"

#### Test 18: Scheduled Date in Past
- [ ] Select "Schedule for a specific date"
- [ ] Pick a past date
- [ ] Try to save
- [ ] **Expected**: Error toast "Scheduled date must be in the future"

### G. Performance Tests

#### Test 19: Large File Upload
- [ ] Try uploading 11MB file
- [ ] **Expected**: Error toast "Maximum file size is 10 MB"
- [ ] Upload 9MB file
- [ ] **Expected**: File uploads successfully
- [ ] Save message
- [ ] **Expected**: Saves without hanging

#### Test 20: Multiple External Emails
- [ ] Add 10 external emails
- [ ] Save with immediate delivery
- [ ] **Expected**: Form saves immediately (doesn't wait)
- [ ] **Expected**: Success message appears
- [ ] **Check**: Emails sent in background

## Common Issues and Solutions

### Issue: Form Still Hangs
**Check**:
1. Browser console for errors
2. Network tab for failed requests
3. Server logs for errors

**Solution**:
- Clear browser cache
- Check PocketBase is running
- Verify email service is configured
- Check `.env.local` has correct values

### Issue: Emails Not Sending
**Check**:
1. Email service configuration in `.env.local`
2. Server logs for email errors
3. Spam folder

**Solution**:
- Verify `SMTP_*` environment variables
- Test email service separately
- Check email service rate limits

### Issue: Document Viewer Not Opening
**Check**:
1. Browser console for errors
2. File URL is accessible
3. PocketBase URL is correct

**Solution**:
- Verify `NEXT_PUBLIC_POCKETBASE_URL` in `.env.local`
- Check file was uploaded successfully
- Try direct URL in browser

### Issue: Voice Notes Not Playing
**Check**:
1. Browser supports WebM/Opus
2. File was uploaded successfully
3. URL is accessible

**Solution**:
- Test in different browser (Chrome recommended)
- Check file size < 10MB
- Verify PocketBase storage is working

## Environment Variables Required

```bash
# PocketBase
NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090

# App URL (for email links)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Email Service (for sending emails)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASSWORD=your-password
SMTP_FROM=noreply@example.com

# Cron Secret (for scheduled messages)
CRON_SECRET=your-secret-key-here
```

## Database Schema Verification

Run this query to verify the schema is correct:

```sql
-- Check special_messages table has all required fields
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'special_messages';

-- Should include:
-- - external_emails (TEXT)
-- - scheduled_date (TEXT)
-- - delivery_trigger (TEXT with CHECK constraint)
```

## Success Criteria

✅ Form saves immediately without hanging
✅ External emails save correctly
✅ Immediate delivery doesn't block form submission
✅ Document viewer opens with glazed background
✅ PDFs display in iframe
✅ Images display full-size
✅ Voice notes record and play
✅ All close methods work (click outside, ESC, X button)
✅ Emails send to recipients (may be delayed)
✅ Internal notifications created for app users
✅ Error messages display for validation failures

## Next Steps After Testing

1. **If all tests pass**: Feature is ready for production
2. **If some tests fail**: Check console logs and fix issues
3. **If emails don't send**: Verify email service configuration
4. **If viewer doesn't work**: Check file URLs and PocketBase connection

## Support

If issues persist:
1. Check browser console for JavaScript errors
2. Check server logs for backend errors
3. Verify all environment variables are set
4. Test with simple message first (no attachments/voice)
5. Gradually add complexity to isolate issue
