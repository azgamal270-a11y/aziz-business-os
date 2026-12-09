# AZIZ Business OS

A calm, connected workspace for running a business. Built with React, TypeScript, Vite, and Supabase.

## Get started

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and anon key.
4. Apply the database migration in `supabase/migrations/` using the Supabase CLI or SQL editor.
5. Run `npm run dev` to start the local development server.

The starter dashboard works without Supabase credentials; set both environment variables to enable the client. Never put a Supabase `service_role` key in a browser environment.

## Project layout

- `src/` — React application, styles, and Supabase client
- `supabase/migrations/` — versioned database schema and row-level security policies
- `.env.example` — required frontend environment variable names
