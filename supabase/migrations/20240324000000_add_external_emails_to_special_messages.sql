-- Add external_emails field to special_messages table
-- This allows sending messages to both nominees AND external email addresses

ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS external_emails TEXT; -- JSON array of external email addresses
ALTER TABLE special_messages ADD COLUMN IF NOT EXISTS scheduled_date TEXT; -- ISO datetime for scheduled delivery

-- Update delivery_trigger check constraint to include 'scheduled'
ALTER TABLE special_messages DROP CONSTRAINT IF EXISTS special_messages_delivery_trigger_check;
ALTER TABLE special_messages ADD CONSTRAINT special_messages_delivery_trigger_check 
  CHECK (delivery_trigger IN ('immediate', 'after_death', 'scheduled'));

-- Add comment for clarity
COMMENT ON COLUMN special_messages.external_emails IS 'JSON array of external email addresses (non-nominees) who should receive the message';
COMMENT ON COLUMN special_messages.scheduled_date IS 'ISO datetime string for scheduled message delivery';
