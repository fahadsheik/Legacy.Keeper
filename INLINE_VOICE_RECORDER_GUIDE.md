# Inline Voice Recorder - Usage Guide

## Overview
A compact, reusable voice recording component that can be embedded directly next to any input field with a microphone button. Perfect for adding voice note functionality to forms without taking up extra space.

## Components

### 1. InlineVoiceRecorder
**File**: `components/shared/inline-voice-recorder.tsx`

Compact voice recorder that displays as a single button when idle.

**Props:**
```typescript
interface InlineVoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void
  onRecordingDelete?: () => void
  existingAudioUrl?: string | null
  maxSizeMB?: number // Default: 10
  className?: string
}
```

**States:**
- **Idle**: Shows microphone button
- **Recording**: Shows red dot with timer and stop button
- **Recorded**: Shows play button with duration and delete button

### 2. InputWithVoice
**File**: `components/shared/input-with-voice.tsx`

Pre-built input/textarea component with integrated voice recording.

**Props:**
```typescript
interface InputWithVoiceProps {
  label?: string
  placeholder?: string
  value?: string
  onChange?: (value: string) => void
  onVoiceRecording?: (audioBlob: Blob) => void
  existingVoiceUrl?: string | null
  multiline?: boolean
  rows?: number
  required?: boolean
  className?: string
  inputClassName?: string
  disabled?: boolean
  maxSizeMB?: number
}
```

## Usage Examples

### Example 1: Basic Input with Voice

```tsx
import { InputWithVoice } from "@/components/shared/input-with-voice"

function MyForm() {
  const [message, setMessage] = useState("")
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)

  return (
    <InputWithVoice
      label="Message"
      placeholder="Type your message..."
      value={message}
      onChange={setMessage}
      onVoiceRecording={setVoiceNote}
      required
    />
  )
}
```

### Example 2: Textarea with Voice

```tsx
import { InputWithVoice } from "@/components/shared/input-with-voice"

function MyForm() {
  const [description, setDescription] = useState("")
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)

  return (
    <InputWithVoice
      label="Description"
      placeholder="Describe your experience..."
      value={description}
      onChange={setDescription}
      onVoiceRecording={setVoiceNote}
      multiline
      rows={5}
    />
  )
}
```

### Example 3: Custom Layout with InlineVoiceRecorder

```tsx
import { Textarea } from "@/components/ui/textarea"
import { InlineVoiceRecorder } from "@/components/shared/inline-voice-recorder"

function CustomForm() {
  const [message, setMessage] = useState("")
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)

  return (
    <div className="space-y-2">
      <Label>Your Message</Label>
      <div className="flex items-start gap-2">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type here..."
          rows={8}
          className="flex-1"
        />
        <InlineVoiceRecorder
          onRecordingComplete={(blob) => setVoiceNote(blob)}
          onRecordingDelete={() => setVoiceNote(null)}
          maxSizeMB={10}
          className="shrink-0 pt-2"
        />
      </div>
    </div>
  )
}
```

### Example 4: Form Submission with Voice Note

```tsx
import { InputWithVoice } from "@/components/shared/input-with-voice"

function FeedbackForm() {
  const [feedback, setFeedback] = useState("")
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const formData = new FormData()
    formData.append("feedback", feedback)
    
    if (voiceNote) {
      formData.append("voiceNote", voiceNote, "voice-note.webm")
    }

    const response = await fetch("/api/feedback", {
      method: "POST",
      body: formData,
    })

    // Handle response...
  }

  return (
    <form onSubmit={handleSubmit}>
      <InputWithVoice
        label="Your Feedback"
        placeholder="Tell us what you think..."
        value={feedback}
        onChange={setFeedback}
        onVoiceRecording={setVoiceNote}
        multiline
        rows={6}
        required
      />
      <Button type="submit">Submit Feedback</Button>
    </form>
  )
}
```

### Example 5: Multiple Voice Inputs

```tsx
function MultiVoiceForm() {
  const [question1, setQuestion1] = useState("")
  const [voice1, setVoice1] = useState<Blob | null>(null)
  
  const [question2, setQuestion2] = useState("")
  const [voice2, setVoice2] = useState<Blob | null>(null)

  return (
    <div className="space-y-6">
      <InputWithVoice
        label="Question 1: What is your goal?"
        value={question1}
        onChange={setQuestion1}
        onVoiceRecording={setVoice1}
        multiline
      />
      
      <InputWithVoice
        label="Question 2: What challenges do you face?"
        value={question2}
        onChange={setQuestion2}
        onVoiceRecording={setVoice2}
        multiline
      />
    </div>
  )
}
```

### Example 6: With Existing Voice Note

```tsx
function EditForm({ existingData }: { existingData: any }) {
  const [message, setMessage] = useState(existingData.message)
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)

  return (
    <InputWithVoice
      label="Message"
      value={message}
      onChange={setMessage}
      onVoiceRecording={setVoiceNote}
      existingVoiceUrl={existingData.voiceNoteUrl}
      multiline
    />
  )
}
```

### Example 7: Disabled State

```tsx
function ViewOnlyForm({ data }: { data: any }) {
  return (
    <InputWithVoice
      label="Message"
      value={data.message}
      existingVoiceUrl={data.voiceNoteUrl}
      disabled
      multiline
    />
  )
}
```

### Example 8: Custom Styling

```tsx
function StyledForm() {
  const [note, setNote] = useState("")
  const [voice, setVoice] = useState<Blob | null>(null)

  return (
    <InputWithVoice
      label="Quick Note"
      value={note}
      onChange={setNote}
      onVoiceRecording={setVoice}
      className="max-w-md"
      inputClassName="bg-gray-50 border-gray-300"
    />
  )
}
```

## Integration with Server Actions

### Server Action Example

```typescript
// app/actions/feedback.ts
"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

export async function submitFeedback(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const feedback = formData.get("feedback") as string
    const voiceNote = formData.get("voiceNote") as File | null

    const data: Record<string, any> = {
      user_id: user.id,
      feedback,
    }

    let record: any
    if (voiceNote && voiceNote.size > 0) {
      const fd = new FormData()
      fd.append("user_id", user.id)
      fd.append("feedback", feedback)
      fd.append("voice_note_url", voiceNote, voiceNote.name)
      record = await pb.collection("feedback").create(fd)
    } else {
      record = await pb.collection("feedback").create(data)
    }

    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}
```

### Client Component Using Server Action

```tsx
"use client"

import { useState } from "react"
import { InputWithVoice } from "@/components/shared/input-with-voice"
import { submitFeedback } from "@/app/actions/feedback"
import { toast } from "@/components/ui/use-toast"

export function FeedbackForm() {
  const [feedback, setFeedback] = useState("")
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData()
    formData.append("feedback", feedback)
    
    if (voiceNote) {
      formData.append("voiceNote", voiceNote, "voice-note.webm")
    }

    const result = await submitFeedback(formData)

    setLoading(false)

    if (result.success) {
      toast({ title: "Feedback submitted successfully" })
      setFeedback("")
      setVoiceNote(null)
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <InputWithVoice
        label="Your Feedback"
        placeholder="Share your thoughts..."
        value={feedback}
        onChange={setFeedback}
        onVoiceRecording={setVoiceNote}
        multiline
        rows={6}
        required
      />
      <Button type="submit" disabled={loading}>
        {loading ? "Submitting..." : "Submit Feedback"}
      </Button>
    </form>
  )
}
```

## Database Schema

Add voice note field to your table:

```sql
ALTER TABLE your_table 
ADD COLUMN IF NOT EXISTS voice_note_url TEXT;
```

## Features

### InlineVoiceRecorder Features
- ✅ Single button when idle (minimal space)
- ✅ Recording indicator with timer
- ✅ Playback with duration display
- ✅ Delete and re-record
- ✅ 10MB size limit
- ✅ Automatic cleanup
- ✅ Error handling

### InputWithVoice Features
- ✅ Works with Input or Textarea
- ✅ Integrated label support
- ✅ Required field indicator
- ✅ Disabled state
- ✅ Custom styling
- ✅ Existing voice note support
- ✅ Voice note indicator

## Visual States

### Idle State
```
[Input field...........................] [🎤]
```

### Recording State
```
[Input field...........................] [🔴 0:05] [⏹]
```

### Recorded State
```
[Input field...........................] [▶️ 0:12] [🗑️]
```

### Playing State
```
[Input field...........................] [⏸ 0:12] [🗑️]
```

## Styling

### Default Styling
- Microphone button: Ghost variant, icon size
- Recording indicator: Red background with pulse animation
- Playback controls: Green background
- Delete button: Destructive color on hover

### Custom Styling
```tsx
<InlineVoiceRecorder
  className="custom-class"
  // ... other props
/>
```

## Browser Compatibility

Same as VoiceRecorder component:
- ✅ Chrome 47+
- ✅ Firefox 25+
- ✅ Safari 14.1+
- ✅ Edge 79+
- ❌ IE (not supported)

## Best Practices

1. **Always provide feedback**: Show recording state clearly
2. **Handle errors gracefully**: Microphone permission denied, etc.
3. **Validate size**: Enforce 10MB limit
4. **Clean up resources**: Revoke object URLs
5. **Provide text alternative**: Don't rely solely on voice
6. **Test on mobile**: Ensure mobile recording works
7. **Accessibility**: Ensure keyboard navigation works

## Common Use Cases

1. **Feedback Forms**: Quick voice feedback alongside text
2. **Support Tickets**: Describe issues with voice
3. **Notes/Memos**: Quick voice notes with text
4. **Comments**: Add voice to text comments
5. **Messages**: Personal voice messages
6. **Testimonials**: Voice testimonials with text
7. **Surveys**: Voice responses to questions
8. **Bug Reports**: Describe bugs with voice

## Troubleshooting

### Microphone button not appearing
- Check component is imported correctly
- Verify browser supports MediaRecorder API
- Check console for errors

### Recording not starting
- Check microphone permissions
- Verify HTTPS (required for microphone access)
- Try different browser

### Voice note not saving
- Check FormData includes voice note
- Verify server action handles File type
- Check file size limit

### Playback not working
- Verify audio URL is correct
- Check browser audio support
- Verify file was uploaded successfully

## Migration from VoiceRecorder

If you're using the full VoiceRecorder component and want to switch:

**Before:**
```tsx
<VoiceRecorder
  onRecordingComplete={setVoice}
  maxSizeMB={10}
/>
```

**After:**
```tsx
<div className="flex items-start gap-2">
  <Textarea {...props} className="flex-1" />
  <InlineVoiceRecorder
    onRecordingComplete={setVoice}
    maxSizeMB={10}
    className="shrink-0 pt-2"
  />
</div>
```

Or use the pre-built component:
```tsx
<InputWithVoice
  {...props}
  onVoiceRecording={setVoice}
  multiline
/>
```

## Performance Tips

1. **Lazy load**: Only render when needed
2. **Cleanup**: Always revoke object URLs
3. **Debounce**: If using with real-time updates
4. **Compression**: Consider server-side compression
5. **Caching**: Cache audio files appropriately

## Accessibility

- ✅ Keyboard accessible (all buttons)
- ✅ Screen reader support (button labels)
- ✅ Visual feedback (recording state)
- ✅ Error messages (clear descriptions)
- ✅ Focus management (proper tab order)

## Security

- ✅ Size limit enforced (10MB)
- ✅ File type validation (audio only)
- ✅ HTTPS required (microphone access)
- ✅ User permission required (microphone)
- ✅ Secure storage (PocketBase)

## Support

For issues:
1. Check browser compatibility
2. Verify microphone permissions
3. Check HTTPS requirement
4. Review console errors
5. Test in different browser
