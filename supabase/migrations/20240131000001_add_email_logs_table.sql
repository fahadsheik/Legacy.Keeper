-- Create email_logs table for tracking email activities
CREATE TABLE IF NOT EXISTS public.email_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient TEXT NOT NULL,
    subject TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('trustee_invitation', 'nominee_invitation', 'general', 'notification')),
    status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'bounced', 'delivered')),
    provider TEXT NOT NULL, -- 'resend', 'sendgrid', etc.
    provider_response JSONB DEFAULT '{}',
    data JSONB DEFAULT '{}', -- Additional metadata
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX idx_email_logs_recipient ON public.email_logs(recipient);
CREATE INDEX idx_email_logs_type ON public.email_logs(type);
CREATE INDEX idx_email_logs_status ON public.email_logs(status);
CREATE INDEX idx_email_logs_sent_at ON public.email_logs(sent_at);

-- Add RLS policies
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

-- Only service role can access email logs
CREATE POLICY "Service role can manage email logs" ON public.email_logs
FOR ALL USING (auth.role() = 'service_role');

-- Update trustees table to include invitation tracking
ALTER TABLE public.trustees 
ADD COLUMN IF NOT EXISTS invitation_token TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS invitation_sent_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS invitation_responded_at TIMESTAMPTZ;

-- Update nominees table to include invitation tracking
ALTER TABLE public.nominees 
ADD COLUMN IF NOT EXISTS invitation_token TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS invitation_sent_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS invitation_responded_at TIMESTAMPTZ;

-- Create function to generate unique invitation tokens
CREATE OR REPLACE FUNCTION generate_invitation_token()
RETURNS TEXT AS $$
BEGIN
    RETURN encode(gen_random_bytes(32), 'base64url');
END;
$$ LANGUAGE plpgsql;

-- Create function to send trustee invitation
CREATE OR REPLACE FUNCTION send_trustee_invitation()
RETURNS TRIGGER AS $$
DECLARE
    invitation_token TEXT;
    user_data RECORD;
    email_html TEXT;
    verification_url TEXT;
BEGIN
    -- Only process if this is a new trustee (INSERT) and status is pending
    IF TG_OP = 'INSERT' AND NEW.status = 'pending' THEN
        -- Generate unique invitation token
        invitation_token := generate_invitation_token();
        
        -- Update the record with the token
        UPDATE public.trustees 
        SET 
            invitation_token = invitation_token,
            invitation_sent_at = NOW()
        WHERE id = NEW.id;
        
        -- Get user data for the invitation
        SELECT name, email INTO user_data
        FROM public.users 
        WHERE id = NEW.user_id;
        
        -- Create verification URL
        verification_url := 'https://legacykeeper.com/verify-trustee?token=' || invitation_token;
        
        -- Create email HTML content
        email_html := '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Trustee Invitation - Legacy Keeper</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #0a2642; color: white; padding: 20px; text-align: center; }
                .content { padding: 30px; background-color: #f9f9f9; }
                .button { display: inline-block; padding: 12px 24px; background-color: #0a2642; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
                .info-box { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🛡️ Trustee Invitation</h1>
                    <p>Legacy Keeper</p>
                </div>
                <div class="content">
                    <h2>You''ve been invited to become a Trustee</h2>
                    <p>Hello <strong>' || NEW.name || '</strong>,</p>
                    <p><strong>' || user_data.name || '</strong> (' || user_data.email || ') has invited you to become a trustee for their Legacy Keeper account.</p>
                    
                    <div class="info-box">
                        <h3>Invitation Details:</h3>
                        <p><strong>Your Name:</strong> ' || NEW.name || '</p>
                        <p><strong>Your Email:</strong> ' || NEW.email || '</p>
                        <p><strong>Relationship:</strong> ' || NEW.relationship || '</p>
                        <p><strong>Invited by:</strong> ' || user_data.name || ' (' || user_data.email || ')</p>
                    </div>
                    
                    <h3>What does being a Trustee mean?</h3>
                    <p>As a trustee, you will have the responsibility to:</p>
                    <ul>
                        <li>Manage and oversee the account holder''s financial affairs</li>
                        <li>Act in the best interest of the account holder and beneficiaries</li>
                        <li>Maintain confidentiality of all financial information</li>
                        <li>Follow the account holder''s instructions and wishes</li>
                    </ul>
                    
                    <div style="text-align: center;">
                        <a href="' || verification_url || '" class="button">Accept or Reject Invitation</a>
                    </div>
                    
                    <p><strong>Important:</strong> This invitation will expire in 7 days. Please respond as soon as possible.</p>
                    
                    <p>If you cannot click the button above, copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; background-color: #f0f0f0; padding: 10px; border-radius: 3px;">' || verification_url || '</p>
                </div>
                <div class="footer">
                    <p>This email was sent by Legacy Keeper on behalf of ' || user_data.name || '</p>
                    <p>If you believe this invitation was sent in error, please contact our support team.</p>
                    <p>&copy; 2024 Legacy Keeper. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>';
        
        -- Call the send-email edge function
        PERFORM net.http_post(
            url := 'https://your-project-id.supabase.co/functions/v1/send-email',
            headers := jsonb_build_object(
                'Content-Type', 'application/json',
                'Authorization', 'Bearer ' || current_setting('app.service_role_key', true)
            ),
            body := jsonb_build_object(
                'to', NEW.email,
                'subject', 'Trustee Invitation from ' || user_data.name || ' - Legacy Keeper',
                'html', email_html,
                'type', 'trustee_invitation',
                'data', jsonb_build_object(
                    'trustee_id', NEW.id,
                    'trustee_name', NEW.name,
                    'trustee_email', NEW.email,
                    'inviter_name', user_data.name,
                    'inviter_email', user_data.email,
                    'verification_url', verification_url
                )
            )
        );
        
        -- Create notification for the inviter
        INSERT INTO public.notifications (user_id, title, message, type, data)
        VALUES (
            NEW.user_id,
            'Trustee Invitation Sent',
            'Invitation sent to ' || NEW.name || ' (' || NEW.email || ')',
            'invitation_sent',
            jsonb_build_object(
                'trustee_id', NEW.id,
                'trustee_name', NEW.name,
                'trustee_email', NEW.email
            )
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create function to send nominee invitation
CREATE OR REPLACE FUNCTION send_nominee_invitation()
RETURNS TRIGGER AS $$
DECLARE
    invitation_token TEXT;
    user_data RECORD;
    email_html TEXT;
    verification_url TEXT;
    access_list TEXT;
BEGIN
    -- Only process if this is a new nominee (INSERT) and status is pending
    IF TG_OP = 'INSERT' AND NEW.status = 'pending' THEN
        -- Generate unique invitation token
        invitation_token := generate_invitation_token();
        
        -- Update the record with the token
        UPDATE public.nominees 
        SET 
            invitation_token = invitation_token,
            invitation_sent_at = NOW()
        WHERE id = NEW.id;
        
        -- Get user data for the invitation
        SELECT name, email INTO user_data
        FROM public.users 
        WHERE id = NEW.user_id;
        
        -- Create verification URL
        verification_url := 'https://legacykeeper.com/verify-nominee?token=' || invitation_token;
        
        -- Format access categories
        access_list := array_to_string(NEW.access_categories, ', ');
        IF access_list = '' THEN
            access_list := 'No specific access granted';
        END IF;
        
        -- Create email HTML content
        email_html := '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Nominee Invitation - Legacy Keeper</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #0a2642; color: white; padding: 20px; text-align: center; }
                .content { padding: 30px; background-color: #f9f9f9; }
                .button { display: inline-block; padding: 12px 24px; background-color: #0a2642; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
                .info-box { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
                .access-box { background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>👥 Nominee Invitation</h1>
                    <p>Legacy Keeper</p>
                </div>
                <div class="content">
                    <h2>You''ve been invited to become a Nominee</h2>
                    <p>Hello <strong>' || NEW.name || '</strong>,</p>
                    <p><strong>' || user_data.name || '</strong> (' || user_data.email || ') has invited you to become a nominee for their Legacy Keeper account.</p>
                    
                    <div class="info-box">
                        <h3>Invitation Details:</h3>
                        <p><strong>Your Name:</strong> ' || NEW.name || '</p>
                        <p><strong>Your Email:</strong> ' || NEW.email || '</p>
                        <p><strong>Relationship:</strong> ' || NEW.relationship || '</p>
                        <p><strong>Invited by:</strong> ' || user_data.name || ' (' || user_data.email || ')</p>
                    </div>
                    
                    <div class="access-box">
                        <h3>🔐 Access Permissions:</h3>
                        <p>You will have access to the following sections:</p>
                        <p><strong>' || access_list || '</strong></p>
                    </div>
                    
                    <h3>What does being a Nominee mean?</h3>
                    <p>As a nominee, you will:</p>
                    <ul>
                        <li>Act as a designated beneficiary for the account holder''s assets</li>
                        <li>Have access to specific sections as granted by the account holder</li>
                        <li>Maintain confidentiality of all shared information</li>
                        <li>Use access permissions responsibly and ethically</li>
                    </ul>
                    
                    <div style="text-align: center;">
                        <a href="' || verification_url || '" class="button">Accept or Reject Invitation</a>
                    </div>
                    
                    <p><strong>Important:</strong> This invitation will expire in 7 days. Please respond as soon as possible.</p>
                    
                    <p>If you cannot click the button above, copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; background-color: #f0f0f0; padding: 10px; border-radius: 3px;">' || verification_url || '</p>
                </div>
                <div class="footer">
                    <p>This email was sent by Legacy Keeper on behalf of ' || user_data.name || '</p>
                    <p>If you believe this invitation was sent in error, please contact our support team.</p>
                    <p>&copy; 2024 Legacy Keeper. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>';
        
        -- Call the send-email edge function
        PERFORM net.http_post(
            url := 'https://your-project-id.supabase.co/functions/v1/send-email',
            headers := jsonb_build_object(
                'Content-Type', 'application/json',
                'Authorization', 'Bearer ' || current_setting('app.service_role_key', true)
            ),
            body := jsonb_build_object(
                'to', NEW.email,
                'subject', 'Nominee Invitation from ' || user_data.name || ' - Legacy Keeper',
                'html', email_html,
                'type', 'nominee_invitation',
                'data', jsonb_build_object(
                    'nominee_id', NEW.id,
                    'nominee_name', NEW.name,
                    'nominee_email', NEW.email,
                    'inviter_name', user_data.name,
                    'inviter_email', user_data.email,
                    'access_categories', NEW.access_categories,
                    'verification_url', verification_url
                )
            )
        );
        
        -- Create notification for the inviter
        INSERT INTO public.notifications (user_id, title, message, type, data)
        VALUES (
            NEW.user_id,
            'Nominee Invitation Sent',
            'Invitation sent to ' || NEW.name || ' (' || NEW.email || ')',
            'invitation_sent',
            jsonb_build_object(
                'nominee_id', NEW.id,
                'nominee_name', NEW.name,
                'nominee_email', NEW.email,
                'access_categories', NEW.access_categories
            )
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic email sending
DROP TRIGGER IF EXISTS trigger_send_trustee_invitation ON public.trustees;
CREATE TRIGGER trigger_send_trustee_invitation
    AFTER INSERT ON public.trustees
    FOR EACH ROW
    EXECUTE FUNCTION send_trustee_invitation();

DROP TRIGGER IF EXISTS trigger_send_nominee_invitation ON public.nominees;
CREATE TRIGGER trigger_send_nominee_invitation
    AFTER INSERT ON public.nominees
    FOR EACH ROW
    EXECUTE FUNCTION send_nominee_invitation();

-- Add comments for documentation
COMMENT ON TABLE public.email_logs IS 'Tracks all email activities for audit and monitoring purposes';
COMMENT ON FUNCTION generate_invitation_token() IS 'Generates a secure random token for invitations';
COMMENT ON FUNCTION send_trustee_invitation() IS 'Automatically sends email invitation when a new trustee is added';
COMMENT ON FUNCTION send_nominee_invitation() IS 'Automatically sends email invitation when a new nominee is added';