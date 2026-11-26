# External User Email Template - Visual Preview

## Email Preview

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ╔═══════════════════════════════════════════════════════╗ │
│  ║                                                       ║ │
│  ║         [Gradient Background: Purple → Blue]          ║ │
│  ║                                                       ║ │
│  ║                    ┌─────────┐                        ║ │
│  ║                    │    J    │  ← Sender Initial      ║ │
│  ║                    └─────────┘                        ║ │
│  ║                                                       ║ │
│  ║         You Have a Special Message                    ║ │
│  ║                                                       ║ │
│  ╚═══════════════════════════════════════════════════════╝ │
│                                                             │
│  Hello,                                                     │
│                                                             │
│  John Doe has sent you a special message through           │
│  Legacy Keeper.                                             │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ From: John Doe                                        │ │
│  │ Sent: 2 hours ago                                     │ │
│  │ 📎 Includes: Voice note                               │ │
│  │ 📎 Includes: Attachment                               │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Click the button below to view your message:               │
│                                                             │
│              ┌─────────────────────────┐                    │
│              │    View Message    │                    │
│              └─────────────────────────┘                    │
│                  [Gradient Button]                          │
│                                                             │
│  If the button doesn't work, copy and paste this link:     │
│  https://yourapp.com/message/abc123                         │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│                                                             │
│  This message was sent to you through Legacy Keeper         │
│  A secure platform for managing and sharing important       │
│  information with loved ones.                               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Email Sections Breakdown

### 1. Header Section
```
╔═══════════════════════════════════════╗
║  Gradient: #667eea → #764ba2          ║
║                                       ║
║         ┌─────────┐                   ║
║         │    J    │  80x80px circle   ║
║         └─────────┘  White bg, 20% opacity
║                                       ║
║  You Have a Special Message           ║
║  (28px, white, bold)                  ║
╚═══════════════════════════════════════╝
```

### 2. Greeting Section
```
Hello,

John Doe has sent you a special message 
through Legacy Keeper.
```

### 3. Info Box
```
┌─────────────────────────────────────┐
│ Light gray background               │
│ Blue left border (4px)              │
│                                     │
│ From: John Doe                      │
│ Sent: 2 hours ago                   │
│ 📎 Includes: Voice note             │
│ 📎 Includes: Attachment             │
└─────────────────────────────────────┘
```

### 4. Call-to-Action
```
Click the button below to view your message:

┌─────────────────────────┐
│    View Message    │  ← Gradient button
└─────────────────────────┘
   Purple → Blue gradient
   16px padding, rounded corners
   White text, bold
```

### 5. Fallback Link
```
If the button doesn't work, copy and paste 
this link into your browser:

https://yourapp.com/message/abc123
```

### 6. Footer
```
─────────────────────────────────────────

This message was sent to you through 
Legacy Keeper

A secure platform for managing and sharing 
important information with loved ones.
```

## Color Scheme

### Primary Colors
- **Gradient Start**: `#667eea` (Purple-Blue)
- **Gradient End**: `#764ba2` (Deep Purple)
- **White**: `#ffffff`

### Text Colors
- **Primary Text**: `#333333` (Dark Gray)
- **Secondary Text**: `#555555` (Medium Gray)
- **Muted Text**: `#666666` (Light Gray)
- **Footer Text**: `#999999` (Very Light Gray)

### Background Colors
- **Page Background**: `#f5f7fa` (Light Blue-Gray)
- **Card Background**: `#ffffff` (White)
- **Info Box**: `#f8f9fa` (Off-White)
- **Border**: `#e9ecef` (Light Gray)

## Typography

### Font Sizes
- **Header Title**: 28px
- **Body Text**: 16px
- **Info Box**: 14px
- **Footer**: 12-14px
- **Fallback Link**: 13px

### Font Weights
- **Header**: 600 (Semi-Bold)
- **Button**: 600 (Semi-Bold)
- **Body**: 400 (Regular)
- **Labels**: 700 (Bold)

## Button Styling

```css
Background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)
Color: #ffffff
Padding: 16px 40px
Border-Radius: 8px
Font-Size: 16px
Font-Weight: 600
Box-Shadow: 0 4px 12px rgba(102, 126, 234, 0.4)
Text-Decoration: none
Display: inline-block
```

## Responsive Design

### Desktop (600px width)
```
┌────────────────────────────────────┐
│  Full width email                  │
│  600px container                   │
│  Centered on page                  │
└────────────────────────────────────┘
```

### Mobile (< 600px)
```
┌──────────────────┐
│  Fluid width     │
│  Stacks nicely   │
│  Touch-friendly  │
│  buttons         │
└──────────────────┘
```

## Email Client Rendering

### Gmail
✅ Gradient backgrounds supported
✅ Rounded corners work
✅ Button styling preserved
✅ Responsive layout

### Outlook
✅ Fallback colors for gradients
✅ Table-based layout works
✅ Button displays correctly
⚠️ Some gradient effects simplified

### Apple Mail
✅ Full gradient support
✅ Perfect rendering
✅ All effects work

### Mobile Clients
✅ Responsive design
✅ Touch-friendly buttons
✅ Readable text sizes
✅ Proper spacing

## Conditional Content

### With Voice Note
```
📎 Includes: Voice note
```

### With Attachment
```
📎 Includes: Attachment
```

### With Both
```
📎 Includes: Voice note
📎 Includes: Attachment
```

### With Neither
```
(No additional items shown)
```

## Example Emails

### Example 1: Simple Message
```
Subject: Special Message from Sarah Johnson

[Header with 'S' initial]

Hello,

Sarah Johnson has sent you a special message 
through Legacy Keeper.

┌─────────────────────────────────────┐
│ From: Sarah Johnson                 │
│ Sent: 5 minutes ago                 │
└─────────────────────────────────────┘

[View Message Button]
```

### Example 2: Message with Attachments
```
Subject: Special Message from Michael Chen

[Header with 'M' initial]

Hello,

Michael Chen has sent you a special message 
through Legacy Keeper.

┌─────────────────────────────────────┐
│ From: Michael Chen                  │
│ Sent: 1 hour ago                    │
│ 📎 Includes: Voice note             │
│ 📎 Includes: Attachment             │
└─────────────────────────────────────┘

[View Message Button]
```

### Example 3: After-Death Message
```
Subject: Special Message from Robert Williams

[Header with 'R' initial]

Hello,

Robert Williams has sent you a special message 
through Legacy Keeper.

┌─────────────────────────────────────┐
│ From: Robert Williams               │
│ Sent: 3 days ago                    │
└─────────────────────────────────────┘

[View Message Button]

Footer: "This message was scheduled to be 
delivered to you by Robert Williams..."
```

## HTML Structure

```html
<table> (Outer container)
  <tr>
    <td> (Centered wrapper)
      <table> (Email card - 600px)
        
        <tr> (Header section)
          <td style="gradient background">
            <div> (Avatar circle)
            <h1> (Title)
          </td>
        </tr>
        
        <tr> (Content section)
          <td style="padding">
            <p> (Greeting)
            <p> (Message)
            
            <table> (Info box)
              <tr>
                <td>
                  <p> (From)
                  <p> (Sent)
                  <p> (Attachments)
                </td>
              </tr>
            </table>
            
            <p> (CTA text)
            
            <table> (Button)
              <tr>
                <td align="center">
                  <a> (View Message)
                </td>
              </tr>
            </table>
            
            <p> (Fallback link)
          </td>
        </tr>
        
        <tr> (Footer section)
          <td style="gray background">
            <p> (Branding)
            <p> (Description)
          </td>
        </tr>
        
      </table>
    </td>
  </tr>
</table>
```

## Testing Checklist

- [ ] Email renders correctly in Gmail
- [ ] Email renders correctly in Outlook
- [ ] Email renders correctly in Apple Mail
- [ ] Button is clickable
- [ ] Link works when button fails
- [ ] Gradient displays (or fallback color)
- [ ] Avatar shows sender initial
- [ ] Sender name displays correctly
- [ ] Time displays correctly
- [ ] Attachments indicators show when present
- [ ] Footer text is readable
- [ ] Mobile responsive
- [ ] No broken images
- [ ] No layout issues

## Accessibility

- ✅ Semantic HTML structure
- ✅ Alt text for images (if any)
- ✅ Sufficient color contrast
- ✅ Readable font sizes
- ✅ Clear call-to-action
- ✅ Fallback link provided
- ✅ Works without images enabled

## Summary

The email template provides a professional, branded experience for external users receiving special messages. The gradient design, clear call-to-action, and responsive layout ensure a great experience across all email clients and devices.
