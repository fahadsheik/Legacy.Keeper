# Database Setup Guide

## Option 1: Create New Supabase Project (Recommended)

### Step 1: Create Supabase Account
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Choose your organization
5. Fill in project details:
   - Name: `Legacy Keeper`
   - Database Password: (generate a strong password)
   - Region: Choose closest to you

### Step 2: Get Your Credentials
1. Once project is created, go to Settings → API
2. Copy the following values:
   - Project URL (starts with `https://`)
   - `anon` `public` key
   - `service_role` `secret` key

### Step 3: Update Environment Variables
Replace the values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Step 4: Set Up Database Schema
1. In your Supabase dashboard, go to SQL Editor
2. Copy and paste the SQL from `DATABASE_STRUCTURE.md`
3. Run the SQL to create all tables

### Step 5: Enable Row Level Security
1. Go to Authentication → Policies
2. Enable RLS for all tables
3. Add the policies mentioned in `DATABASE_STRUCTURE.md`

## Option 2: Use Existing Project (If you have access)

If you have access to the existing project `fxtxegzuubiunsanfzbb.supabase.co`:

1. Get the credentials from the project owner
2. Update `.env.local` with the real credentials
3. The database should already be set up

## Current Status

✅ **Frontend**: Running on http://localhost:3001
✅ **Dependencies**: Installed and working
✅ **Environment**: Template created
⚠️ **Database**: Needs real Supabase credentials

## Next Steps

1. Set up Supabase project (Option 1 or 2 above)
2. Update `.env.local` with real credentials
3. Test the application by registering a new user
4. Verify database connections are working

## Testing the Setup

Once you have real credentials:

1. Restart the dev server: `npm run dev`
2. Go to http://localhost:3001
3. Try to register a new user
4. Check if data is being saved to Supabase

## Troubleshooting

- If you get "Invalid Supabase URL" errors, check your environment variables
- If authentication fails, verify your anon key is correct
- If database operations fail, check your service role key
- Make sure RLS policies are set up correctly