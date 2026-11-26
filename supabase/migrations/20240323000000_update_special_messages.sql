-- Update special_messages table to support nominees and custom emails with after-death delivery

-- Add new fields for nominee-specific messages and delivery control
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS recipient_type TEXT DEFAULT 'users' CHECK (recipient_type IN ('users', 'nominees', 'custom_emails'));
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS nominee_ids TEXT; -- JSON array of nominee IDs
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS custom_emails TEXT; -- JSON array of email addresses
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS delivery_trigger TEXT DEFAULT 'after_death' CHECK (delivery_trigger IN ('immediate', 'after_death'));
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS is_delivered BOOLEAN DEFAULT FALSE;
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS delivered_at TEXT;
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS delivered_by TEXT; -- Trustee/Admin who triggered delivery
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS death_confirmed_at TEXT;
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS death_confirmed_by TEXT; -- Trustee who confirmed death
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS voice_note_url TEXT; -- Voice recording file

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_special_messages_user ON special_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_special_messages_delivered ON special_messages(is_delivered);
CREATE INDEX IF NOT EXISTS idx_special_messages_trigger ON special_messages(delivery_trigger);
