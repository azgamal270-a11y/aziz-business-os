# AZIZ Business OS

A calm, connected workspace for running a business. Built with React, TypeScript, Vite, and Supabase.

## Get started

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and **anon/public** key.
4. Apply all migrations in `supabase/migrations/` using the Supabase CLI or SQL editor, in timestamp order.
5. Run `npm run dev` to start the local development server.

The app requires both Supabase environment variables. Never put a Supabase `service_role` or secret key in a browser environment. Email/password sign-up and sign-in use Supabase Auth; configure email confirmation and redirect URLs in your Supabase project as needed.

## Project layout

- `src/` — React application, authentication, client management, and Supabase client
- `supabase/migrations/` — versioned database schema and row-level security policies
- `.env.example` — required frontend environment variable names
