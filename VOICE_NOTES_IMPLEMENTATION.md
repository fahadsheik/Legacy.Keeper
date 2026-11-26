# Voice Notes for Special Messages - Implementation Guide

## Overview
Users can now record or upload voice notes (up to 10MB) as part of their special messages. Voice notes are stored securely and delivered to recipients along with the text message after death confirmation.

## Features

### 1. Recording
- **Browser-based recording** using MediaRecorder API
- **Real-time recording timer** showing elapsed time
- **Pause/Resume** functionality during recording
- **10MB size limit** with automatic validation
- **Audio format**: WebM with Opus codec (widely supported)

### 2. Upload
- **File upload** as alternative to recording
- **Accepts any audio format** (mp3, wav, m4a, webm, etc.)
- **10MB size limit** enforced
- **File type validation**

### 3. Playback
- **Built-in audio player** with play/pause controls
- **Progress bar** showing current position
- **Time display** (current time / total duration)
- **Visual feedback** during playback

### 4. Management
- **Delete recording** before saving
- **Re-record** if not satisfied
- **Preview** before submitting message

## Components

### 1. VoiceRecorder
**File**: `components/special-messages/voice-recorder.tsx`

Main recording component with full functionality.

**Props:**
```typescript
interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void
  existingAudioUrl?: string | null
  maxSizeMB?: number // Default: 10
}
```

**Features:**
- Start/stop recording
- Pause/resume recording
- Upload audio file
- Playback with controls
- Delete recording
- Size validation
- Time display

**Usage:**
```tsx
import { VoiceRecorder } from "@/components/special-messages/voice-recorder"

<VoiceRecorder
  onRecordingComplete={(blob) => setVoiceNote(blob)}
  existingAudioUrl={message?.voice_note_url}
  maxSizeMB={10}
/>
```

### 2. VoiceNotePlayer
**File**: `components/special-messages/voice-note-player.tsx`

Playback-only component for displaying existing voice notes.

**Props:**
```typescript
interface VoiceNotePlayerProps {
  audioUrl: string
  compact?: boolean // Default: false
}
```

**Features:**
- Play/pause controls
- Progress bar
- Time display
- Compact mode for lists

**Usage:**
```tsx
import { VoiceNotePlayer } from "@/components/special-messages/voice-note-player"

// Full player
<VoiceNotePlayer audioUrl={voiceNoteUrl} />

// Compact player (for lists)
<VoiceNotePlayer audioUrl={voiceNoteUrl} compact />
```

## Database Schema

### Updated special_messages Table
```sql
ALTER TABLE special_messages 
ADD COLUMN IF NOT EXISTS voice_note_url TEXT;
```

The `voice_note_url` field stores the filename of the uploaded voice note, similar to `attachment_url`.

## Server Actions

### Updated Functions

#### createSpecialMessage(formData)
Now accepts `voiceNote` file in FormData.

**Parameters:**
```typescript
formData.append("voiceNote", blob, "voice-note.webm")
```

**Handling:**
```typescript
const voiceNote = formData.get("voiceNote") as File | null

if (voiceNote && voiceNote.size > 0) {
  fd.append("voice_note_url", voiceNote, voiceNote.name)
}
```

#### updateSpecialMessage(id, formData)
Same as create - accepts voice note updates.

#### deliverSpecialMessage(messageId, ...)
Updated email template to include voice note link.

**Email Template:**
```html
${voiceNoteUrl ? `
  <p style="margin-top: 20px;">
    <a href="${voiceNoteUrl}" style="display: inline-block; padding: 10px 20px; background-color: #10b981; color: white; text-decoration: none; border-radius: 5px;">
      🎤 Listen to Voice Note
    </a>
  </p>
` : ""}
```

## Technical Details

### Recording Process

1. **Request Microphone Access**
   ```typescript
   const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
   ```

2. **Create MediaRecorder**
   ```typescript
   const mediaRecorder = new MediaRecorder(stream, {
     mimeType: "audio/webm;codecs=opus"
   })
   ```

3. **Collect Audio Chunks**
   ```typescript
   mediaRecorder.ondataavailable = (event) => {
     if (event.data.size > 0) {
       audioChunksRef.current.push(event.data)
     }
   }
   ```

4. **Create Blob on Stop**
   ```typescript
   mediaRecorder.onstop = () => {
     const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" })
     // Validate size
     // Create URL for playback
     // Call onRecordingComplete
   }
   ```

### Size Validation

```typescript
const sizeMB = audioBlob.size / (1024 * 1024)
if (sizeMB > maxSizeMB) {
  toast({
    title: "Recording too large",
    description: `Recording size (${sizeMB.toFixed(2)} MB) exceeds the ${maxSizeMB} MB limit.`,
    variant: "destructive",
  })
  return
}
```

### File Upload Validation

```typescript
// Check file type
if (!file.type.startsWith("audio/")) {
  toast({
    title: "Invalid file type",
    description: "Please upload an audio file.",
    variant: "destructive",
  })
  return
}

// Check size
const sizeMB = file.size / (1024 * 1024)
if (sizeMB > maxSizeMB) {
  toast({
    title: "File too large",
    description: `File size exceeds the ${maxSizeMB} MB limit.`,
    variant: "destructive",
  })
  return
}
```

### Storage

Voice notes are stored in PocketBase's file storage system:

1. **Upload**: Sent as FormData with field name `voice_note_url`
2. **Storage**: PocketBase stores file and returns filename
3. **Retrieval**: Construct URL using collection ID, record ID, and filename
4. **Access**: Public URL accessible via direct link

**URL Format:**
```
{POCKETBASE_URL}/api/files/{collectionId}/{recordId}/{filename}
```

## Browser Compatibility

### MediaRecorder API Support
- ✅ Chrome 47+
- ✅ Firefox 25+
- ✅ Safari 14.1+
- ✅ Edge 79+
- ❌ IE (not supported)

### Fallback
If MediaRecorder is not supported, users can still upload audio files.

## User Flow

### Recording Flow
```
User clicks "Start Recording"
  ↓
Browser requests microphone permission
  ↓
User grants permission
  ↓
Recording starts (timer shows elapsed time)
  ↓
User can pause/resume
  ↓
User clicks "Stop"
  ↓
Recording saved as Blob
  ↓
Playback controls appear
  ↓
User can preview recording
  ↓
User can delete and re-record
  ↓
User submits form
  ↓
Voice note uploaded to server
```

### Upload Flow
```
User clicks "Upload Audio"
  ↓
File picker opens
  ↓
User selects audio file
  ↓
File validated (type & size)
  ↓
Playback controls appear
  ↓
User can preview audio
  ↓
User submits form
  ↓
Voice note uploaded to server
```

### Delivery Flow
```
Trustee confirms death
  ↓
System fetches all pending messages
  ↓
For each message with voice note:
  - Construct voice note URL
  - Include in email template
  ↓
Recipients receive email
  ↓
Recipients click "Listen to Voice Note"
  ↓
Browser plays audio file
```

## UI States

### 1. Initial State (No Recording)
- "Start Recording" button
- "Upload Audio" button

### 2. Recording State
- Red pulsing dot indicator
- Timer showing elapsed time
- Pause/Resume button
- Stop button
- Size limit reminder

### 3. Paused State
- Timer frozen
- Resume button highlighted
- Stop button available

### 4. Recorded State (Playback)
- Play/Pause button
- Progress bar
- Time display (current / total)
- Delete button
- File size display

### 5. Playing State
- Pause button
- Animated progress bar
- Updating time display

## Error Handling

### Microphone Access Denied
```typescript
toast({
  title: "Microphone access denied",
  description: "Please allow microphone access to record voice notes.",
  variant: "destructive",
})
```

### Recording Too Large
```typescript
toast({
  title: "Recording too large",
  description: `Recording size (${sizeMB.toFixed(2)} MB) exceeds the ${maxSizeMB} MB limit. Please record a shorter message.`,
  variant: "destructive",
})
```

### Invalid File Type
```typescript
toast({
  title: "Invalid file type",
  description: "Please upload an audio file.",
  variant: "destructive",
})
```

### Upload Failed
```typescript
toast({
  title: "Upload failed",
  description: "Failed to upload voice note. Please try again.",
  variant: "destructive",
})
```

## Best Practices

### For Users
1. **Test microphone** before recording important messages
2. **Record in quiet environment** for best quality
3. **Keep recordings under 5 minutes** to stay within size limit
4. **Preview recording** before submitting
5. **Speak clearly** and at moderate pace

### For Developers
1. **Always validate file size** on both client and server
2. **Handle microphone permission gracefully**
3. **Provide clear error messages**
4. **Clean up audio URLs** to prevent memory leaks
5. **Test on multiple browsers**
6. **Provide upload alternative** for unsupported browsers

## Testing Checklist

- [ ] Can start recording
- [ ] Can pause/resume recording
- [ ] Can stop recording
- [ ] Recording timer works correctly
- [ ] Size limit enforced (10MB)
- [ ] Can delete recording
- [ ] Can re-record after delete
- [ ] Can upload audio file
- [ ] File type validation works
- [ ] File size validation works
- [ ] Playback controls work
- [ ] Progress bar updates correctly
- [ ] Time display accurate
- [ ] Can submit form with voice note
- [ ] Voice note saved to database
- [ ] Voice note URL constructed correctly
- [ ] Voice note accessible via URL
- [ ] Voice note included in delivery email
- [ ] Recipients can play voice note
- [ ] Works on Chrome
- [ ] Works on Firefox
- [ ] Works on Safari
- [ ] Works on Edge
- [ ] Mobile recording works
- [ ] Mobile playback works

## Troubleshooting

### Recording not starting
1. Check microphone permissions in browser
2. Verify MediaRecorder API support
3. Check console for errors
4. Try different browser

### Recording stops immediately
1. Check microphone is not in use by another app
2. Verify browser has microphone access
3. Check for browser extensions blocking access

### Playback not working
1. Verify audio URL is correct
2. Check file was uploaded successfully
3. Verify file format is supported
4. Check browser console for errors

### Size limit exceeded
1. Record shorter message
2. Use lower quality recording (if option available)
3. Compress audio file before upload
4. Split into multiple messages

## Future Enhancements

- [ ] Audio quality selection (low/medium/high)
- [ ] Waveform visualization during recording
- [ ] Audio trimming/editing
- [ ] Multiple voice notes per message
- [ ] Transcription of voice notes
- [ ] Voice note compression
- [ ] Background noise reduction
- [ ] Volume normalization
- [ ] Playback speed control
- [ ] Download voice note option
- [ ] Share voice note separately
- [ ] Voice note analytics (duration, size)

## Security Considerations

1. **File Type Validation**: Only accept audio files
2. **Size Limits**: Enforce 10MB limit to prevent abuse
3. **Access Control**: Only sender can access before delivery
4. **Secure Storage**: Files stored in PocketBase with proper permissions
5. **HTTPS Required**: Microphone API requires secure context
6. **No Sensitive Data**: Warn users not to include passwords/PINs

## Performance Optimization

1. **Lazy Loading**: Load audio player only when needed
2. **Blob URLs**: Use object URLs for efficient memory usage
3. **Cleanup**: Revoke object URLs when component unmounts
4. **Compression**: Consider server-side audio compression
5. **CDN**: Serve audio files from CDN for faster delivery
6. **Caching**: Cache audio files in browser

## Accessibility

1. **Keyboard Controls**: All buttons keyboard accessible
2. **Screen Reader Support**: Proper ARIA labels
3. **Visual Feedback**: Clear visual states for all actions
4. **Error Messages**: Clear, descriptive error messages
5. **Alternative Text**: Describe audio content in text message
6. **Captions**: Consider adding transcription option

## Support

For issues or questions:
1. Check browser compatibility
2. Verify microphone permissions
3. Check file size and format
4. Review console errors
5. Test in different browser
6. Contact system administrator
