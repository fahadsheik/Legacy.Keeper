import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailRequest {
  to: string
  subject: string
  html: string
  type: 'trustee_invitation' | 'nominee_invitation' | 'general'
  data?: Record<string, any>
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { to, subject, html, type, data }: EmailRequest = await req.json()

    // Validate required fields
    if (!to || !subject || !html) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: to, subject, html' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Email service configuration
    const emailService = Deno.env.get('EMAIL_SERVICE') || 'resend' // Default to Resend
    
    let emailResult
    
    if (emailService === 'resend') {
      // Use Resend API
      const resendApiKey = Deno.env.get('RESEND_API_KEY')
      
      if (!resendApiKey) {
        throw new Error('RESEND_API_KEY environment variable is not set')
      }

      const emailPayload = {
        from: 'Legacy Keeper <noreply@legacykeeper.com>',
        to: [to],
        subject: subject,
        html: html,
      }

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailPayload),
      })

      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(`Resend API error: ${response.status} - ${errorData}`)
      }

      emailResult = await response.json()
    } else if (emailService === 'sendgrid') {
      // Use SendGrid API
      const sendgridApiKey = Deno.env.get('SENDGRID_API_KEY')
      
      if (!sendgridApiKey) {
        throw new Error('SENDGRID_API_KEY environment variable is not set')
      }

      const emailPayload = {
        personalizations: [
          {
            to: [{ email: to }],
            subject: subject,
          },
        ],
        from: { email: 'noreply@legacykeeper.com', name: 'Legacy Keeper' },
        content: [
          {
            type: 'text/html',
            value: html,
          },
        ],
      }

      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sendgridApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailPayload),
      })

      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(`SendGrid API error: ${response.status} - ${errorData}`)
      }

      emailResult = { message: 'Email sent successfully via SendGrid' }
    } else {
      throw new Error(`Unsupported email service: ${emailService}`)
    }

    // Log email activity to database
    try {
      await supabase
        .from('email_logs')
        .insert({
          recipient: to,
          subject: subject,
          type: type,
          status: 'sent',
          provider: emailService,
          provider_response: emailResult,
          data: data || {},
          sent_at: new Date().toISOString(),
        })
    } catch (logError) {
      console.error('Failed to log email activity:', logError)
      // Don't fail the request if logging fails
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully',
        provider: emailService,
        result: emailResult 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Email sending error:', error)
    
    return new Response(
      JSON.stringify({ 
        error: 'Failed to send email', 
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})